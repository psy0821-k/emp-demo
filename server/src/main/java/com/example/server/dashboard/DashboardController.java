package com.example.server.dashboard;

import com.example.server.approval.ApprovalService;
import com.example.server.auth.Access;
import com.example.server.auth.Action;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Stream;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {

    private static final int MAX_DEPARTMENTS = 10;
    private static final int MAX_YEARS = 10;

    record Card(String id, long count, String route, String link) {
    }

    record Cards(List<Card> items) {
    }

    record Period(String current, String previous) {
    }

    record PeriodCount(long current, long previous) {
    }

    record DepartmentCount(String name, long count) {
    }

    record Trend(List<String> labels, List<Long> joined, List<Long> left) {
    }

    record Hr(String asOf, Period period, long headcount, PeriodCount joined, PeriodCount left, long activeDepartments,
            List<DepartmentCount> headcountByDepartment, Trend trend) {
    }

    private final JdbcClient jdbc;
    private final ApprovalService approvals;
    private final Access access;

    DashboardController(JdbcClient jdbc, ApprovalService approvals, Access access) {
        this.jdbc = jdbc;
        this.approvals = approvals;
        this.access = access;
    }

    /** 처리할 일의 건수. 조회 권한이 있는 화면의 카드만 돌려준다 */
    @GetMapping("/cards")
    Cards cards() {
        Long me = access.currentAccount().getId();
        LocalDate today = LocalDate.now();
        List<Card> items = Stream.of(
                        card("approvalTodo", "approvals", approvals.todoCount(me), "/approvals", "/approvals"),
                        card("lowStock", "inventory-stocks", count("select count(*) from safety_stock s where s.quantity > "
                                        + "(select coalesce(sum(quantity), 0) from stock where item_id = s.item_id)"),
                                "/inventory/stocks", "/inventory/stocks?shortage=true"),
                        card("brokenAsset", "assets", count("select count(*) from asset where status = 'broken'"), "/assets",
                                "/assets"),
                        card("openRepair", "maintenance", count("select count(*) from repair_request where status <> 'done'"),
                                "/maintenance", "/maintenance"),
                        card("overdueCheck", "maintenance-checks", count("select count(*) from check_plan where next_date < ?", today),
                                "/maintenance-checks", "/maintenance-checks"),
                        card("supplyWaiting", "supplies", count("select count(*) from supply_request where status = 'requested'"),
                                "/supplies", "/supplies"),
                        card("expiringContract", "contracts", count("select count(*) from contract where terminated_at is null "
                                        + "and start_date <= ? and end_date between ? and ?", today, today, today.plusDays(30)),
                                "/contracts", "/contracts"))
                .filter(entry -> access.can(entry.pageId(), Action.READ))
                .map(Entry::card)
                .toList();
        return new Cards(items);
    }

    private record Entry(String pageId, Card card) {
    }

    private static Entry card(String id, String pageId, long count, String route, String link) {
        return new Entry(pageId, new Card(id, count, route, link));
    }

    /** 올해와 작년을 비교하고 연도별 입사, 퇴사 추이를 만든다(최대 10년) */
    @GetMapping("/hr")
    Hr hr() {
        access.require("employees", Action.READ);
        LocalDate today = LocalDate.now();
        int year = today.getYear();
        long first = jdbc.sql("select coalesce(extract(year from min(joined_at)), ?)::bigint from employee")
                .param(year)
                .query(Long.class)
                .single();
        List<Integer> years = Stream.iterate((int) Math.max(Math.min(first, year), year - (MAX_YEARS - 1)), y -> y <= year, y -> y + 1)
                .toList();
        List<Long> joined = years.stream().map(y -> countIn("joined_at", y)).toList();
        List<Long> left = years.stream().map(y -> countIn("left_at", y)).toList();
        List<DepartmentCount> byDepartment = jdbc.sql("select d.name, count(e.id) as total from department d "
                        + "left join employee e on e.department_id = d.id and e.status = 'active' "
                        + "where d.active group by d.id, d.name order by total desc, d.name limit ?")
                .param(MAX_DEPARTMENTS)
                .query((row, index) -> new DepartmentCount(row.getString("name"), row.getLong("total")))
                .list();
        return new Hr(today.toString(), new Period("올해", "작년"),
                count("select count(*) from employee where status = 'active'"),
                new PeriodCount(countIn("joined_at", year), countIn("joined_at", year - 1)),
                new PeriodCount(countIn("left_at", year), countIn("left_at", year - 1)),
                count("select count(*) from department where active"), byDepartment,
                new Trend(years.stream().map(String::valueOf).toList(), joined, left));
    }

    /** column에는 상수 이름만 넣는다 */
    private long countIn(String column, int year) {
        return count("select count(*) from employee where extract(year from " + column + ") = ?", year);
    }

    private long count(String sql, Object... params) {
        return jdbc.sql(sql).params(params).query(Long.class).single();
    }
}
