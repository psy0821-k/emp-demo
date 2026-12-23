package com.example.server.approval;

import com.example.server.attendance.ShiftCoverage;
import com.example.server.attendance.WorkCalendar;
import com.example.server.auth.Account;
import com.example.server.auth.AccountRepository;
import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import com.example.server.notification.ApprovalNotice;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ApprovalService {

    /** 지출 항목. 예산을 항목별로 세므로 정해진 목록만 받는다 */
    public static final List<String> EXPENSE_CATEGORIES = List.of("식비", "교통비", "비품", "접대비", "기타");
    private static final List<String> FORMS = List.of("general", "leave", "expense");
    private static final List<String> LEAVE_TYPES = List.of("annual", "half", "sick");
    private static final int MAX_APPROVERS = 3;
    private static final int MAX_HALVES_PER_DAY = 2;
    private static final long MAX_AMOUNT = 999_999_999_999L;
    /** 영수증은 이미지나 PDF, 1MB 이하. base64는 원본보다 약 4/3배 길다 */
    private static final Pattern RECEIPT =
            Pattern.compile("data:(image/(png|jpeg|webp|gif)|application/pdf);base64,[A-Za-z0-9+/]+=*+");
    private static final int MAX_RECEIPT_LENGTH = 1_400_000;

    record Approver(String id, String name) {
    }

    private final ApprovalRepository approvals;
    private final AccountRepository accounts;

    private final WorkCalendar calendar;
    private final ShiftCoverage coverage;
    private final JdbcClient jdbc;
    private final ApplicationEventPublisher events;

    ApprovalService(ApprovalRepository approvals, AccountRepository accounts, WorkCalendar calendar, ShiftCoverage coverage,
            JdbcClient jdbc, ApplicationEventPublisher events) {
        this.approvals = approvals;
        this.accounts = accounts;
        this.calendar = calendar;
        this.coverage = coverage;
        this.jdbc = jdbc;
        this.events = events;
    }

    /** 결재자로 고를 수 있는 사람(본인과 잠긴 계정 제외) */
    @Transactional(readOnly = true)
    List<Approver> approvers(Long me) {
        return accounts.findAll(Sort.by("id")).stream()
                .filter(account -> !account.getId().equals(me) && !account.isLocked())
                .map(account -> new Approver(String.valueOf(account.getId()), account.getName()))
                .toList();
    }

    /** 내가 결재할 차례인 문서 수 */
    @Transactional(readOnly = true)
    public long todoCount(Long me) {
        return list(me, false).totalCount();
    }

    /** todo는 내가 결재할 차례인 문서, mine은 내가 올린 문서(최근 것부터) */
    ListQuery.Page<ApprovalView> list(Long me, boolean isMine) {
        List<ApprovalView> items = approvals.findAllByOrderByIdDesc().stream()
                .filter(doc -> isMine ? doc.isRequestedBy(me) : doc.canDecide(me))
                .map(doc -> ApprovalView.of(doc, me))
                .toList();
        return new ListQuery.Page<>(items, items.size());
    }

    @Transactional(readOnly = true)
    ApprovalView get(String id, Long me) {
        return Inputs.id(id)
                .flatMap(approvals::findById)
                .filter(doc -> doc.canView(me))
                // 근무 인원은 결재할 사람에게만 알려 준다
                .map(doc -> ApprovalView.of(doc, me,
                        doc.canDecide(me) && doc.getLeaveType() != null ? coverageOf(doc) : null))
                .orElseThrow(ApprovalService::notFound);
    }

    void create(Account requester, Map<String, Object> body) {
        String form = body.get("form") instanceof String value && FORMS.contains(value) ? value : null;
        if (form == null) {
            throw ApiException.badRequest("양식을 골라 주세요.");
        }
        String title = Inputs.text(body, "title");
        String content = Inputs.text(body, "content");
        if (title.isEmpty() || Inputs.length(title) > 100 || content.isEmpty() || Inputs.length(content) > 2000) {
            throw ApiException.badRequest("제목과 내용을 확인해 주세요.");
        }
        ApprovalInput.Leave leave = form.equals("leave") ? readLeave(body.get("leave")) : null;
        ApprovalInput.Expense expense = form.equals("expense") ? readExpense(body.get("expense")) : null;
        List<ApprovalStep> steps = readSteps(body.get("approverIds"), requester.getId());
        if (leave != null) {
            requireAvailableLeave(requester.getId(), leave);
        }
        Approval saved = approvals.save(new Approval(new ApprovalInput(form, title, content, leave, expense),
                requester.getId(), requester.getName(), steps));
        publish(saved.currentApproverId(), "requested", saved);
    }

    private void publish(Long recipientId, String type, Approval doc) {
        events.publishEvent(new ApprovalNotice(recipientId, type, String.valueOf(doc.getId()), doc.getNumber(), doc.getTitle()));
    }

    /** 날짜가 겹치지 않고 잔여 일수가 남아야 한다. 같은 사람의 동시 신청은 트랜잭션이 끝날 때까지 하나씩 처리한다 */
    private void requireAvailableLeave(Long accountId, ApprovalInput.Leave leave) {
        jdbc.sql("select 1 from (select pg_advisory_xact_lock(3, ?)) as locked")
                .param(accountId.intValue())
                .query(Integer.class)
                .single();
        if (isLeaveOverlapped(accountId, leave)) {
            String message = "이미 휴가를 신청한 날짜가 있습니다.";
            throw ApiException.conflict(message, Map.of("startDate", message));
        }
        if (!calendar.hasLeaveBalance(accountId, leave.type(), leave.startDate(), leave.endDate())) {
            throw ApiException.conflict("남은 연차가 부족합니다.");
        }
    }

    /** 승인됐거나 결재를 기다리는 휴가와 날짜가 겹치는지. 같은 날 반차는 두 번까지 된다 */
    private boolean isLeaveOverlapped(Long accountId, ApprovalInput.Leave added) {
        List<Approval> clashes = approvals.findByRequesterIdAndLeaveTypeNotNull(accountId).stream()
                .filter(doc -> doc.isActive() && !doc.getLeaveStart().isAfter(added.endDate())
                        && !doc.getLeaveEnd().isBefore(added.startDate()))
                .toList();
        boolean isHalfOnly = added.type().equals("half")
                && clashes.stream().allMatch(doc -> doc.getLeaveType().equals("half"));
        return isHalfOnly ? clashes.size() >= MAX_HALVES_PER_DAY : !clashes.isEmpty();
    }

    /** 승인 또는 반려. 반려는 사유가 필요하다 */
    void decide(String id, Long me, Map<String, Object> body) {
        Approval doc = findForUpdate(id);
        if (!doc.isPending()) {
            throw ApiException.conflict("이미 끝난 결재입니다.");
        }
        if (!doc.canDecide(me)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "결재할 차례가 아닙니다.");
        }
        String decision = Inputs.text(body, "decision");
        if (!decision.equals("approve") && !decision.equals("reject")) {
            throw ApiException.badRequest("승인 또는 반려를 골라 주세요.");
        }
        String reason = Inputs.limit(Inputs.text(body, "reason"), 200);
        if (decision.equals("reject") && reason.isEmpty()) {
            throw ApiException.badRequest("반려 사유를 입력해 주세요.");
        }
        if (decision.equals("approve") && doc.getLeaveType() != null) {
            requireReasonForShortage(doc, reason);
        }
        doc.decide(decision.equals("approve"), reason);
        // 결재가 남았으면 다음 결재자에게, 끝났으면 신청자에게 알린다
        if (doc.isPending()) {
            publish(doc.currentApproverId(), "requested", doc);
        } else {
            publish(doc.getRequesterId(), decision.equals("approve") ? "approved" : "rejected", doc);
        }
    }

    /** 근무 인원이 부족해도 승인할 수 있지만 사유를 남긴다 */
    private void requireReasonForShortage(Approval doc, String reason) {
        coverage.lockDepartment(doc.getRequesterId());
        if (reason.isEmpty() && !coverageOf(doc).shortages().isEmpty()) {
            String message = "근무 인원이 부족합니다. 승인 사유를 입력해 주세요.";
            throw ApiException.invalidFields(Map.of("reason", message));
        }
    }

    private ShiftCoverage.Coverage coverageOf(Approval doc) {
        return coverage.check(doc.getRequesterId(), doc.getLeaveStart(), doc.getLeaveEnd());
    }

    void withdraw(String id, Long me) {
        Approval doc = findForUpdate(id);
        if (!doc.isRequestedBy(me)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "신청자만 회수할 수 있습니다.");
        }
        if (!doc.withdraw()) {
            throw ApiException.conflict("결재가 시작됐거나 끝난 문서는 회수할 수 없습니다.");
        }
        publish(doc.firstApproverId(), "withdrawn", doc);
    }

    private Approval findForUpdate(String id) {
        return Inputs.id(id).flatMap(approvals::findForUpdate).orElseThrow(ApprovalService::notFound);
    }

    private static ApiException notFound() {
        return ApiException.notFound("결재 문서를 찾을 수 없습니다.");
    }

    private static ApprovalInput.Leave readLeave(Object raw) {
        ApiException invalid = ApiException.badRequest("휴가 종류와 기간을 확인해 주세요.");
        Map<String, Object> leave = Inputs.object(raw).orElseThrow(() -> invalid);
        String type = Inputs.text(leave, "type");
        var startDate = Inputs.date(Inputs.text(leave, "startDate")).orElseThrow(() -> invalid);
        var endDate = Inputs.date(Inputs.text(leave, "endDate")).orElseThrow(() -> invalid);
        if (!LEAVE_TYPES.contains(type) || endDate.isBefore(startDate) || type.equals("half") && !startDate.equals(endDate)) {
            throw invalid;
        }
        return new ApprovalInput.Leave(type, startDate, endDate);
    }

    private static ApprovalInput.Expense readExpense(Object raw) {
        ApiException invalid = ApiException.badRequest("사용일, 금액, 항목, 영수증을 확인해 주세요.");
        Map<String, Object> expense = Inputs.object(raw).orElseThrow(() -> invalid);
        var usedAt = Inputs.date(Inputs.text(expense, "usedAt")).orElseThrow(() -> invalid);
        String category = Inputs.text(expense, "category");
        long amount = Inputs.whole(expense.get("amount"), 1, MAX_AMOUNT).orElseThrow(() -> invalid);
        if (!EXPENSE_CATEGORIES.contains(category)) {
            throw invalid;
        }
        if (!expense.containsKey("receipt")) {
            return new ApprovalInput.Expense(usedAt, amount, category, null, null);
        }
        Map<String, Object> receipt = Inputs.object(expense.get("receipt")).orElseThrow(() -> invalid);
        String name = Inputs.limit(Inputs.text(receipt, "name"), 100);
        String dataUrl = Inputs.text(receipt, "dataUrl");
        if (name.isEmpty() || dataUrl.length() > MAX_RECEIPT_LENGTH || !RECEIPT.matcher(dataUrl).matches()) {
            throw invalid;
        }
        return new ApprovalInput.Expense(usedAt, amount, category, name, dataUrl);
    }

    /** 결재자 1~3명. 본인과 중복, 없는 사람은 받지 않는다 */
    private List<ApprovalStep> readSteps(Object raw, Long requesterId) {
        ApiException invalid = ApiException.badRequest("본인이 아닌 결재자를 1~3명, 겹치지 않게 골라 주세요.");
        if (!(raw instanceof List<?> ids) || ids.isEmpty() || ids.size() > MAX_APPROVERS || new HashSet<>(ids).size() != ids.size()) {
            throw invalid;
        }
        return ids.stream()
                .map(id -> Inputs.id(id instanceof String value ? value : null)
                        .flatMap(accounts::findById)
                        .filter(account -> !account.getId().equals(requesterId) && !account.isLocked())
                        .map(account -> new ApprovalStep(account.getId(), account.getName()))
                        .orElseThrow(() -> invalid))
                .toList();
    }
}
