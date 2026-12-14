package com.example.server.expense;

import com.example.server.approval.Approval;
import com.example.server.approval.ApprovalRepository;
import com.example.server.approval.ApprovalService;
import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Predicate;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** 경비와 예산. 사용액은 결재에서 최종 승인된 지출만 센다 */
@RestController
@RequestMapping("/expenses")
@Transactional
public class ExpenseController {

    private static final long MAX_AMOUNT = 999_999_999_999L;

    record Receipt(String name, String dataUrl) {
    }

    record Expense(String docId, String number, String title, String requesterId, String requesterName, String usedAt, long amount,
            String category, @JsonInclude(JsonInclude.Include.NON_NULL) Receipt receipt, String paidAt) {
    }

    record Expenses(List<Expense> items, long totalAmount) {
    }

    record Budget(String category, long budget, long used, long remaining) {
    }

    private final ApprovalRepository approvals;
    private final ExpensePaymentRepository payments;
    private final ExpenseBudgetRepository budgets;
    private final Access access;

    ExpenseController(ApprovalRepository approvals, ExpensePaymentRepository payments, ExpenseBudgetRepository budgets,
            Access access) {
        this.approvals = approvals;
        this.payments = payments;
        this.budgets = budgets;
        this.access = access;
    }

    @GetMapping("/me")
    Expenses mine(@RequestParam(required = false, defaultValue = "") String month) {
        access.require("expenses", Action.READ);
        if (!month.matches("\\d{4}-\\d{2}")) {
            throw ApiException.badRequest("조회할 달을 확인해 주세요.");
        }
        Long me = access.currentAccount().getId();
        return list(doc -> doc.getRequesterId().equals(me) && doc.getUsedAt().toString().startsWith(month + "-"), item -> true);
    }

    @GetMapping("/payments")
    Expenses paymentList(@RequestParam(required = false) String status) {
        access.require("expenses-payments", Action.READ);
        boolean isPaid = "paid".equals(status);
        return list(doc -> true, item -> (item.paidAt() != null) == isPaid);
    }

    /** 지급 완료 처리. 되돌릴 수 없다 */
    @PostMapping("/{id}/pay")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void pay(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require("expenses-payments", Action.UPDATE);
        Long approvalId = Inputs.id(id)
                .filter(found -> approvals.approvedExpenses().stream().anyMatch(doc -> doc.getId().equals(found)))
                .orElseThrow(() -> ApiException.notFound("승인된 경비를 찾을 수 없습니다."));
        if (payments.existsById(approvalId)) {
            throw ApiException.conflict("이미 지급한 경비입니다.");
        }
        LocalDate paidAt = Inputs.date(Inputs.text(body, "paidAt"))
                .orElseThrow(() -> ApiException.badRequest("지급일을 확인해 주세요."));
        if (payments.pay(approvalId, paidAt) == 0) {
            throw ApiException.conflict("이미 지급한 경비입니다.");
        }
    }

    /** 사용액은 지급 대기와 지급 완료를 모두 더하고 사용일의 연도로 센다 */
    @GetMapping("/budgets")
    List<Budget> budgetSummary(@RequestParam(required = false, defaultValue = "") String year) {
        access.require("expenses-budgets", Action.READ);
        if (!year.matches("[2-9]\\d{3}")) {
            throw ApiException.badRequest("조회할 연도를 확인해 주세요.");
        }
        int budgetYear = Integer.parseInt(year);
        Map<String, Long> planned = budgets.findByBudgetYear(budgetYear).stream()
                .collect(Collectors.toMap(ExpenseBudget::getCategory, ExpenseBudget::getAmount));
        Map<String, Long> used = approvals.approvedExpenses().stream()
                .filter(doc -> doc.getUsedAt().getYear() == budgetYear)
                .collect(Collectors.groupingBy(Approval::getCategory, Collectors.summingLong(Approval::getAmount)));
        return ApprovalService.EXPENSE_CATEGORIES.stream()
                .map(category -> {
                    long budget = planned.getOrDefault(category, 0L);
                    long spent = used.getOrDefault(category, 0L);
                    return new Budget(category, budget, spent, budget - spent);
                })
                .toList();
    }

    @PutMapping("/budgets")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void setBudget(@RequestBody Map<String, Object> body) {
        access.require("expenses-budgets", Action.UPDATE);
        int year = Inputs.integer(body.get("year"), 2000, 9999)
                .orElseThrow(() -> ApiException.badRequest("연도를 확인해 주세요."));
        String category = Inputs.text(body, "category");
        if (!ApprovalService.EXPENSE_CATEGORIES.contains(category)) {
            throw ApiException.badRequest("항목을 확인해 주세요.");
        }
        long amount = Inputs.whole(body.get("amount"), 0, MAX_AMOUNT)
                .orElseThrow(() -> ApiException.badRequest("예산 금액을 확인해 주세요."));
        budgets.save(new ExpenseBudget(year, category, amount));
    }

    /** 승인된 지출에 지급일을 붙인다(사용일이 최근인 것부터) */
    private Expenses list(Predicate<Approval> ofDoc, Predicate<Expense> ofItem) {
        Map<Long, LocalDate> paid = payments.findAll().stream()
                .collect(Collectors.toMap(ExpensePayment::getApprovalId, ExpensePayment::getPaidAt));
        List<Expense> items = approvals.approvedExpenses().stream()
                .filter(ofDoc)
                .sorted(Comparator.comparing(Approval::getUsedAt).reversed())
                .map(doc -> new Expense(String.valueOf(doc.getId()), doc.getNumber(), doc.getTitle(),
                        String.valueOf(doc.getRequesterId()), doc.getRequesterName(), doc.getUsedAt().toString(), doc.getAmount(),
                        doc.getCategory(),
                        doc.getReceiptName() == null ? null : new Receipt(doc.getReceiptName(), doc.getReceiptData()),
                        paid.containsKey(doc.getId()) ? paid.get(doc.getId()).toString() : null))
                .filter(ofItem)
                .toList();
        return new Expenses(items, items.stream().mapToLong(Expense::amount).sum());
    }
}
