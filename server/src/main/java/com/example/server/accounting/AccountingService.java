package com.example.server.accounting;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 전표 저장과 원장 조회. 저장하는 전표는 언제나 차변 합과 대변 합이 같다 */
@Service
@Transactional
public class AccountingService {

    private static final long MAX_AMOUNT = 999_999_999_999L;
    private static final int MIN_LINES = 2;
    private static final int MAX_LINES = 20;

    public record Account(String code, String name, String type) {
    }

    /** 다른 업무가 넘기는 전표 한 줄. 계정은 이름으로 가리킨다 */
    public record Posting(String accountName, String detail, long debit, long credit) {
    }

    public record Line(String accountCode, String accountName, String detail, long debit, long credit) {
    }

    public record Journal(String id, String date, String description, String source, List<Line> lines) {
    }

    public record Balance(String code, String name, String type, long debit, long credit, long balance) {
    }

    public record TrialBalance(List<Balance> rows, long totalDebit, long totalCredit) {
    }

    public record LedgerLine(String journalId, String date, String description, long debit, long credit, long balance) {
    }

    public record AccountLedger(Account account, long opening, List<LedgerLine> lines) {
    }

    private final JdbcClient jdbc;

    AccountingService(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional(readOnly = true)
    List<Account> accounts() {
        return jdbc.sql("select code, name, type from ledger_account order by code")
                .query((row, index) -> new Account(row.getString("code"), row.getString("name"), row.getString("type")))
                .list();
    }

    /** 그달의 전표(나중에 만든 것부터) */
    @Transactional(readOnly = true)
    List<Journal> journals(String month) {
        YearMonth yearMonth = month(month);
        Map<String, Journal> journals = new LinkedHashMap<>();
        jdbc.sql("""
                select j.id, j.entry_date, j.description, j.source, l.account_code, a.name, l.detail, l.debit, l.credit
                from journal j
                join journal_line l on l.journal_id = j.id
                join ledger_account a on a.code = l.account_code
                where j.entry_date between ? and ?
                order by j.id desc, l.line_no""")
                .params(yearMonth.atDay(1), yearMonth.atEndOfMonth())
                .query(row -> {
                    String id = row.getString("id");
                    Journal journal = journals.get(id);
                    if (journal == null) {
                        journal = new Journal(id, row.getString("entry_date"), row.getString("description"),
                                row.getString("source"), new ArrayList<>());
                        journals.put(id, journal);
                    }
                    journal.lines().add(new Line(row.getString("account_code"), row.getString("name"),
                            row.getString("detail"), row.getLong("debit"), row.getLong("credit")));
                });
        return List.copyOf(journals.values());
    }

    /** 그달 말까지 쌓인 계정별 합계. 거래가 없는 계정은 뺀다 */
    @Transactional(readOnly = true)
    TrialBalance trialBalance(String month) {
        List<Balance> rows = jdbc.sql("""
                select a.code, a.name, a.type, sum(l.debit) as debit, sum(l.credit) as credit
                from journal_line l
                join journal j on j.id = l.journal_id
                join ledger_account a on a.code = l.account_code
                where j.entry_date <= ?
                group by a.code, a.name, a.type
                order by a.code""")
                .param(month(month).atEndOfMonth())
                .query((row, index) -> {
                    String type = row.getString("type");
                    long debit = row.getLong("debit");
                    long credit = row.getLong("credit");
                    return new Balance(row.getString("code"), row.getString("name"), type, debit, credit,
                            balanceOf(type, debit, credit));
                })
                .list();
        return new TrialBalance(rows, rows.stream().mapToLong(Balance::debit).sum(),
                rows.stream().mapToLong(Balance::credit).sum());
    }

    /** 한 계정의 그달 거래와 잔액. opening은 그달 전까지의 잔액이다 */
    @Transactional(readOnly = true)
    AccountLedger ledger(String code, String month) {
        YearMonth yearMonth = month(month);
        Account account = accounts().stream()
                .filter(item -> item.code().equals(code))
                .findFirst()
                .orElseThrow(() -> ApiException.notFound("계정과목을 찾을 수 없습니다."));
        long opening = jdbc.sql("""
                select coalesce(sum(l.debit), 0) as debit, coalesce(sum(l.credit), 0) as credit
                from journal_line l join journal j on j.id = l.journal_id
                where l.account_code = ? and j.entry_date < ?""")
                .params(code, yearMonth.atDay(1))
                .query((row, index) -> balanceOf(account.type(), row.getLong("debit"), row.getLong("credit")))
                .single();
        List<LedgerLine> lines = new ArrayList<>();
        jdbc.sql("""
                select j.id, j.entry_date, j.description, l.debit, l.credit
                from journal_line l join journal j on j.id = l.journal_id
                where l.account_code = ? and j.entry_date between ? and ?
                order by j.entry_date, j.id, l.line_no""")
                .params(code, yearMonth.atDay(1), yearMonth.atEndOfMonth())
                .query(row -> {
                    long previous = lines.isEmpty() ? opening : lines.getLast().balance();
                    long debit = row.getLong("debit");
                    long credit = row.getLong("credit");
                    lines.add(new LedgerLine(row.getString("id"), row.getString("entry_date"), row.getString("description"),
                            debit, credit, previous + balanceOf(account.type(), debit, credit)));
                });
        return new AccountLedger(account, opening, lines);
    }

    /** 화면에서 직접 쓰는 전표 */
    void write(Map<String, Object> body) {
        ApiException invalid = ApiException.badRequest("전표 날짜, 적요, 계정과 금액을 확인해 주세요.");
        LocalDate date = Inputs.date(Inputs.text(body, "date")).orElseThrow(() -> invalid);
        String description = Inputs.text(body, "description");
        if (description.isEmpty() || Inputs.length(description) > 100
                || !(body.get("lines") instanceof List<?> raw) || raw.size() < MIN_LINES || raw.size() > MAX_LINES) {
            throw invalid;
        }
        Map<String, String> names = new LinkedHashMap<>();
        accounts().forEach(account -> names.put(account.code(), account.name()));
        List<Posting> postings = raw.stream().map(item -> {
            Map<String, Object> line = Inputs.object(item).orElseThrow(() -> invalid);
            String name = names.get(Inputs.text(line, "accountCode"));
            long debit = Inputs.whole(line.get("debit"), 0, MAX_AMOUNT).orElseThrow(() -> invalid);
            long credit = Inputs.whole(line.get("credit"), 0, MAX_AMOUNT).orElseThrow(() -> invalid);
            // 한 줄은 차변과 대변 중 한쪽만 쓴다
            if (name == null || (debit == 0) == (credit == 0)) {
                throw invalid;
            }
            return new Posting(name, "", debit, credit);
        }).toList();
        save(date, description, "manual", null, null, postings);
    }

    /** 급여를 마감한 달의 전표를 만든다 */
    public void postPayroll(String month, List<Posting> postings) {
        save(YearMonth.parse(month).atEndOfMonth(), month + " 급여 마감", "payroll", month, null, postings);
    }

    /** 그달에 살아 있는 급여 전표가 있는지 */
    @Transactional(readOnly = true)
    public boolean hasPayroll(String month) {
        return activePayroll(month) != null;
    }

    /** 마감을 취소하면 전표를 지우지 않고 차변과 대변을 바꾼 전표를 남긴다 */
    public void reversePayroll(String month) {
        Long id = activePayroll(month);
        if (id == null) {
            return;
        }
        List<Posting> postings = jdbc.sql("""
                select a.name, l.detail, l.debit, l.credit
                from journal_line l join ledger_account a on a.code = l.account_code
                where l.journal_id = ? order by l.line_no""")
                .param(id)
                .query((row, index) -> new Posting(row.getString("name"), row.getString("detail"), row.getLong("credit"),
                        row.getLong("debit")))
                .list();
        save(YearMonth.parse(month).atEndOfMonth(), month + " 급여 마감 취소", "reversal", month, id, postings);
    }

    private Long activePayroll(String month) {
        return jdbc.sql("""
                select j.id from journal j
                where j.source = 'payroll' and j.source_key = ?
                    and not exists (select 1 from journal r where r.reversed_of = j.id)""")
                .param(month)
                .query(Long.class)
                .optional()
                .orElse(null);
    }

    private void save(LocalDate date, String description, String source, String sourceKey, Long reversedOf,
            List<Posting> postings) {
        long debit = postings.stream().mapToLong(Posting::debit).sum();
        long credit = postings.stream().mapToLong(Posting::credit).sum();
        if (debit != credit) {
            throw ApiException.badRequest("차변 합과 대변 합이 같아야 합니다.");
        }
        long id = jdbc.sql("insert into journal (entry_date, description, source, source_key, reversed_of) "
                        + "values (?, ?, ?, ?, ?) returning id")
                .params(date, description, source, sourceKey, reversedOf)
                .query(Long.class)
                .single();
        for (int index = 0; index < postings.size(); index++) {
            Posting posting = postings.get(index);
            jdbc.sql("insert into journal_line (journal_id, line_no, account_code, detail, debit, credit) "
                            + "select ?, ?, code, ?, ?, ? from ledger_account where name = ?")
                    .params(id, index, posting.detail(), posting.debit(), posting.credit(), posting.accountName())
                    .update();
        }
    }

    /** 자산과 비용은 차변이, 부채, 자본, 수익은 대변이 늘어나는 쪽이다 */
    private static long balanceOf(String type, long debit, long credit) {
        return type.equals("asset") || type.equals("expense") ? debit - credit : credit - debit;
    }

    private static YearMonth month(String value) {
        if (value == null || !value.matches("\\d{4}-(0[1-9]|1[0-2])")) {
            throw ApiException.badRequest("조회할 달을 확인해 주세요.");
        }
        return YearMonth.parse(value);
    }
}
