package com.example.server.payroll;

import com.example.server.payroll.PayrollTypes.Edit;
import com.example.server.payroll.PayrollTypes.Line;
import com.example.server.payroll.PayrollTypes.Wage;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

/** 급여 테이블 읽고 쓰기 */
@Repository
class PayrollStore {

    private final JdbcClient jdbc;
    private final ObjectMapper mapper;

    PayrollStore(JdbcClient jdbc, ObjectMapper mapper) {
        this.jdbc = jdbc;
        this.mapper = mapper;
    }

    /** 마감, 수정이 겹치지 않게 트랜잭션이 끝날 때까지 하나씩 처리한다 */
    void lock() {
        jdbc.sql("select 1 from (select pg_advisory_xact_lock(2)) as locked").query(Integer.class).single();
    }

    Map<String, Double> rates() {
        return jdbc.sql("select rate_key, rate from payroll_rate").query().listOfRows().stream()
                .collect(Collectors.toMap(row -> (String) row.get("rate_key"), row -> (Double) row.get("rate")));
    }

    void saveRate(String key, double rate) {
        jdbc.sql("update payroll_rate set rate = ? where rate_key = ?").params(rate, key).update();
    }

    /** 명세서 윗부분에 보이는 소속, 직급, 입사일 */
    record Profile(String department, String position, String joinedAt) {

        static final Profile NONE = new Profile("", "", "");
    }

    /** 직원이 연결된 계정의 정보만 돌려준다 */
    Map<Long, Profile> profiles() {
        Map<Long, Profile> profiles = new LinkedHashMap<>();
        jdbc.sql("""
                select a.id, d.name as department, e.position, cast(e.joined_at as varchar) as joined_at
                from account a
                join employee e on e.id = a.employee_id
                join department d on d.id = e.department_id""")
                .query().listOfRows()
                .forEach(row -> profiles.put((Long) row.get("id"), new Profile((String) row.get("department"),
                        (String) row.get("position"), (String) row.get("joined_at"))));
        return profiles;
    }

    Map<Long, Wage> wages() {
        Map<Long, Wage> wages = new LinkedHashMap<>();
        jdbc.sql("select * from payroll_wage").query().listOfRows().forEach(row -> wages.put((Long) row.get("account_id"),
                new Wage((String) row.get("wage_type"), (Long) row.get("annual_salary"),
                        (Long) row.get("amount"), (Double) row.get("included_hours"),
                        (Long) row.get("allowance"), (Long) row.get("meal_allowance"), (Integer) row.get("dependents"),
                        (Integer) row.get("children"))));
        return wages;
    }

    void saveWage(Long accountId, Wage wage) {
        jdbc.sql("insert into payroll_wage (account_id, wage_type, annual_salary, amount, included_hours, allowance, "
                        + "meal_allowance, dependents, children) values (?, ?, ?, ?, ?, ?, ?, ?, ?) "
                        + "on conflict (account_id) do update set wage_type = excluded.wage_type, amount = excluded.amount, "
                        + "annual_salary = excluded.annual_salary, "
                        + "included_hours = excluded.included_hours, allowance = excluded.allowance, "
                        + "meal_allowance = excluded.meal_allowance, dependents = excluded.dependents, "
                        + "children = excluded.children")
                .params(accountId, wage.type(), wage.annualSalary(), wage.amount(), wage.includedHours(), wage.allowance(),
                        wage.mealAllowance(), wage.dependents(), wage.children())
                .update();
    }

    Map<Long, Edit> edits(String month) {
        Map<Long, Edit> edits = new LinkedHashMap<>();
        jdbc.sql("select * from payroll_edit where pay_month = ?").param(month).query().listOfRows()
                .forEach(row -> edits.put((Long) row.get("account_id"), new Edit((Double) row.get("overtime_hours"),
                        mapper.readValue((String) row.get("deductions"), new TypeReference<Map<String, Long>>() {
                        }))));
        return edits;
    }

    void saveEdit(String month, Long accountId, Edit edit) {
        jdbc.sql("insert into payroll_edit (pay_month, account_id, overtime_hours, deductions) values (?, ?, ?, ?) "
                        + "on conflict (pay_month, account_id) do update set overtime_hours = excluded.overtime_hours, "
                        + "deductions = excluded.deductions")
                .params(month, accountId, edit.overtimeHours(), mapper.writeValueAsString(edit.deductions()))
                .update();
    }

    Optional<List<Line>> closed(String month) {
        return jdbc.sql("select pay_lines from payroll_closed where pay_month = ?").param(month).query(String.class).optional()
                .map(this::lines);
    }

    /** 마감한 모든 달(최근 달부터) */
    Map<String, List<Line>> allClosed() {
        Map<String, List<Line>> closed = new LinkedHashMap<>();
        jdbc.sql("select * from payroll_closed order by pay_month desc").query().listOfRows()
                .forEach(row -> closed.put((String) row.get("pay_month"), lines((String) row.get("pay_lines"))));
        return closed;
    }

    void close(String month, List<Line> lines) {
        jdbc.sql("insert into payroll_closed (pay_month, pay_lines) values (?, ?)")
                .params(month, mapper.writeValueAsString(lines))
                .update();
    }

    int reopen(String month) {
        return jdbc.sql("delete from payroll_closed where pay_month = ?").param(month).update();
    }

    private List<Line> lines(String json) {
        return mapper.readValue(json, new TypeReference<List<Line>>() {
        });
    }
}
