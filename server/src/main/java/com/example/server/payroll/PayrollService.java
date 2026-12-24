package com.example.server.payroll;

import com.example.server.accounting.AccountingService;
import com.example.server.attendance.WorkCalendar;
import com.example.server.auth.Account;
import com.example.server.auth.AccountRepository;
import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.payroll.PayrollTypes.Edit;
import com.example.server.payroll.PayrollTypes.Ledger;
import com.example.server.payroll.PayrollTypes.Line;
import com.example.server.payroll.PayrollTypes.Wage;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.ToLongFunction;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class PayrollService {

    private static final long MAX_AMOUNT = 999_999_999;
    private static final long MAX_ANNUAL_SALARY = 9_999_999_999L;
    private static final int MONTHS = 12;
    private static final int PAY_DAY = 25;
    private static final double MAX_HOURS = 300;
    private static final int MAX_DEPENDENTS = 20;
    private static final List<String> DEDUCTION_KEYS =
            List.of("pension", "health", "care", "employment", "incomeTax", "localTax");

    record Employee(String userId, String name, Wage wage) {
    }

    record Settings(Map<String, Double> rates, List<Employee> employees) {
    }

    record Payslip(String month, @com.fasterxml.jackson.annotation.JsonUnwrapped Line line) {
    }

    record Entry(String account, String detail, long debit, long credit) {
    }

    record Paid(String userId, String name, long gross, long totalDeduction, long net, long companyTotal) {
    }

    record Voucher(String date, int headcount, List<Paid> employees, List<Entry> entries, long totalDebit, long totalCredit) {
    }

    record VoucherBody(Voucher voucher) {
    }

    private final PayrollStore store;
    private final AccountRepository accounts;
    private final WorkCalendar calendar;

    private final AccountingService accounting;

    PayrollService(PayrollStore store, AccountRepository accounts, WorkCalendar calendar, AccountingService accounting) {
        this.accounting = accounting;
        this.store = store;
        this.accounts = accounts;
        this.calendar = calendar;
    }

    /** 마감한 달은 확정 금액을, 아니면 지금 설정으로 계산한 값을 돌려준다 */
    @Transactional(readOnly = true)
    Ledger ledger(String month) {
        YearMonth yearMonth = month(month, "조회할 달을 확인해 주세요.");
        return store.closed(month)
                .map(lines -> new Ledger(true, lines, List.of()))
                .orElseGet(() -> calculate(yearMonth));
    }

    private Ledger calculate(YearMonth month) {
        Map<Long, Wage> wages = store.wages();
        Map<Long, Edit> edits = store.edits(month.toString());
        Map<Long, Double> overtime = calendar.overtimeHours(month);
        Map<String, Double> rates = store.rates();
        Map<Long, PayrollStore.Profile> profiles = store.profiles();
        List<Line> lines = new ArrayList<>();
        List<String> unsetNames = new ArrayList<>();
        for (Account account : allAccounts()) {
            Wage wage = wages.get(account.getId());
            if (wage == null) {
                unsetNames.add(account.getName());
            } else {
                lines.add(PayCalculator.line(String.valueOf(account.getId()), account.getName(), wage,
                        edits.getOrDefault(account.getId(), Edit.NONE), overtime.getOrDefault(account.getId(), 0.0), rates,
                        month.atDay(PAY_DAY).toString())
                        .withProfile(profiles.getOrDefault(account.getId(), PayrollStore.Profile.NONE)));
            }
        }
        return new Ledger(false, lines, unsetNames);
    }

    void editLine(String month, String userId, Map<String, Object> body) {
        store.lock();
        month(month, "조회할 달을 확인해 주세요.");
        if (store.closed(month).isPresent()) {
            throw ApiException.conflict("마감한 달은 고칠 수 없습니다.");
        }
        Long accountId = Inputs.id(userId)
                .filter(store.wages()::containsKey)
                .orElseThrow(() -> ApiException.notFound("급여 대상이 아닙니다."));
        store.saveEdit(month, accountId, readEdit(body));
    }

    void close(String month) {
        store.lock();
        YearMonth yearMonth = month(month, "마감할 달을 확인해 주세요.");
        if (store.closed(month).isPresent()) {
            throw ApiException.conflict("이미 마감한 달입니다.");
        }
        List<Line> lines = calculate(yearMonth).lines();
        if (lines.isEmpty()) {
            throw ApiException.badRequest("급여 대상이 없습니다. 급여 설정에서 임금을 먼저 입력해 주세요.");
        }
        store.close(month, lines);
        post(yearMonth, lines);
    }

    void reopen(String month) {
        store.lock();
        if (store.reopen(month) == 0) {
            throw ApiException.conflict("마감하지 않은 달입니다.");
        }
        accounting.reversePayroll(month);
    }

    /** 회계 원장이 생기기 전에 마감한 달은 서버를 시작할 때 전표를 만든다 */
    @EventListener(ApplicationReadyEvent.class)
    public void postMissingVouchers() {
        store.lock();
        store.allClosed().forEach((month, lines) -> {
            if (!accounting.hasPayroll(month)) {
                post(YearMonth.parse(month), lines);
            }
        });
    }

    private void post(YearMonth month, List<Line> lines) {
        accounting.postPayroll(month.toString(), voucher(month, lines).entries().stream()
                .map(entry -> new AccountingService.Posting(entry.account(), entry.detail(), entry.debit(), entry.credit()))
                .toList());
    }

    @Transactional(readOnly = true)
    Settings settings() {
        Map<Long, Wage> wages = store.wages();
        return new Settings(store.rates(), allAccounts().stream()
                .map(account -> new Employee(String.valueOf(account.getId()), account.getName(), wages.get(account.getId())))
                .toList());
    }

    void setRates(Map<String, Object> body) {
        Map<String, Double> rates = new LinkedHashMap<>();
        for (String key : store.rates().keySet()) {
            rates.put(key, number(body.get(key), 100, "요율은 0에서 100 사이로 입력해 주세요."));
        }
        rates.forEach(store::saveRate);
    }

    void setWage(String userId, Map<String, Object> body) {
        Long accountId = Inputs.id(userId)
                .filter(accounts::existsById)
                .orElseThrow(() -> ApiException.notFound("직원을 찾을 수 없습니다."));
        String type = Inputs.text(body, "type");
        if (!type.equals("standard") && !type.equals("inclusive")) {
            throw ApiException.badRequest("임금 방식을 골라 주세요.");
        }
        String amountMessage = "연봉과 수당을 확인해 주세요.";
        long annualSalary = Inputs.whole(body.get("annualSalary"), MONTHS, MAX_ANNUAL_SALARY)
                .orElseThrow(() -> ApiException.badRequest(amountMessage));
        long allowance = Inputs.whole(body.get("allowance"), 0, MAX_AMOUNT)
                .orElseThrow(() -> ApiException.badRequest(amountMessage));
        String hoursMessage = "포함된 초과 근무 시간을 확인해 주세요.";
        double includedHours = number(body.get("includedHours"), MAX_HOURS, hoursMessage);
        boolean isInclusive = type.equals("inclusive");
        if (isInclusive && includedHours == 0) {
            throw ApiException.badRequest(hoursMessage);
        }
        // 식대와 가족 수를 보내지 않으면 식대 0원, 본인 1명으로 본다
        long mealAllowance = Inputs.whole(body.getOrDefault("mealAllowance", 0), 0, MAX_AMOUNT)
                .orElseThrow(() -> ApiException.badRequest(amountMessage));
        String familyMessage = "공제대상가족 수와 자녀 수를 확인해 주세요.";
        int dependents = Math.toIntExact(Inputs.whole(body.getOrDefault("dependents", 1), 1, MAX_DEPENDENTS)
                .orElseThrow(() -> ApiException.badRequest(familyMessage)));
        int children = Math.toIntExact(Inputs.whole(body.getOrDefault("children", 0), 0, dependents - 1)
                .orElseThrow(() -> ApiException.badRequest(familyMessage)));
        store.saveWage(accountId, new Wage(type, annualSalary, annualSalary / MONTHS, isInclusive ? includedHours : 0, allowance,
                mealAllowance, dependents, children));
    }

    @Transactional(readOnly = true)
    List<Payslip> payslips(Long me) {
        String userId = String.valueOf(me);
        return store.allClosed().entrySet().stream()
                .flatMap(month -> month.getValue().stream()
                        .filter(line -> line.userId().equals(userId))
                        .map(line -> new Payslip(month.getKey(), line)))
                .toList();
    }

    /** 차변은 급여와 회사 부담분, 대변은 떼어 둔 돈(예수금)과 줄 돈이다. 마감 전이면 null */
    @Transactional(readOnly = true)
    VoucherBody voucher(String month) {
        YearMonth yearMonth = month(month, "조회할 달을 확인해 주세요.");
        return new VoucherBody(store.closed(month).map(lines -> voucher(yearMonth, lines)).orElse(null));
    }

    private static Voucher voucher(YearMonth month, List<Line> lines) {
        List<Entry> entries = List.of(
                        new Entry("급여", month + " 급여", sum(lines, Line::gross), 0),
                        new Entry("복리후생비", "4대 보험 회사 부담분", sum(lines, Line::companyTotal), 0),
                        credit("예수금", "국민연금", sum(lines, line -> line.deductions().pension())),
                        credit("예수금", "건강보험(장기요양 포함)",
                                sum(lines, line -> line.deductions().health() + line.deductions().care())),
                        credit("예수금", "고용보험", sum(lines, line -> line.deductions().employment())),
                        credit("예수금", "소득세", sum(lines, line -> line.deductions().incomeTax())),
                        credit("예수금", "지방소득세", sum(lines, line -> line.deductions().localTax())),
                        credit("미지급비용", "4대 보험 회사 부담분", sum(lines, Line::companyTotal)),
                        credit("미지급급여", "직원이 받는 금액", sum(lines, Line::net)))
                .stream()
                .filter(entry -> entry.debit() != 0 || entry.credit() != 0)
                .toList();
        List<Paid> employees = lines.stream()
                .map(line -> new Paid(line.userId(), line.name(), line.gross(), line.totalDeduction(), line.net(),
                        line.companyTotal()))
                .toList();
        return new Voucher(month.atEndOfMonth().toString(), lines.size(), employees, entries,
                entries.stream().mapToLong(Entry::debit).sum(), entries.stream().mapToLong(Entry::credit).sum());
    }

    private static Entry credit(String account, String detail, long amount) {
        return new Entry(account, detail, 0, amount);
    }

    private static long sum(List<Line> lines, ToLongFunction<Line> pick) {
        return lines.stream().mapToLong(pick).sum();
    }

    private static Edit readEdit(Map<String, Object> body) {
        ApiException invalid = ApiException.badRequest("초과 시간과 공제 금액을 확인해 주세요.");
        Map<String, Object> raw = Inputs.object(body.get("deductions")).orElseThrow(() -> invalid);
        if (!body.containsKey("overtimeHours")) {
            throw invalid;
        }
        Double hours = body.get("overtimeHours") == null ? null
                : number(body.get("overtimeHours"), MAX_HOURS, invalid.getMessage());
        Map<String, Long> deductions = new LinkedHashMap<>();
        for (String key : DEDUCTION_KEYS) {
            if (raw.containsKey(key)) {
                deductions.put(key, Inputs.whole(raw.get(key), 0, MAX_AMOUNT).orElseThrow(() -> invalid));
            }
        }
        return new Edit(hours, deductions);
    }

    private static double number(Object value, double max, String message) {
        if (value instanceof Number number && number.doubleValue() >= 0 && number.doubleValue() <= max) {
            return number.doubleValue();
        }
        throw ApiException.badRequest(message);
    }

    private static YearMonth month(String value, String message) {
        if (value == null || !value.matches("\\d{4}-(0[1-9]|1[0-2])")) {
            throw ApiException.badRequest(message);
        }
        return YearMonth.parse(value);
    }

    private List<Account> allAccounts() {
        return accounts.findAll(Sort.by("id"));
    }
}
