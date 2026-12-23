package com.example.server.attendance;

import com.example.server.approval.Approval;
import com.example.server.approval.ApprovalRepository;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 휴가를 승인하면 같은 부서, 같은 근무조의 인원이 최소 인원보다 적어지는지 센다. 승인된 휴가만 빼고 반차도 빠진 것으로 본다 */
@Service
@Transactional(readOnly = true)
public class ShiftCoverage {

    private static final int MAX_SPAN_DAYS = 366;

    public record Shortage(String date, String shift, long remaining, int minimum) {
    }

    /** linked가 false면 신청자 계정에 직원이 연결되지 않아 확인하지 못한 것이다 */
    public record Coverage(boolean linked, List<Shortage> shortages) {
    }

    private final WorkCalendar calendar;
    private final ApprovalRepository approvals;
    private final JdbcClient jdbc;

    ShiftCoverage(WorkCalendar calendar, ApprovalRepository approvals, JdbcClient jdbc) {
        this.calendar = calendar;
        this.approvals = approvals;
        this.jdbc = jdbc;
    }

    /** 같은 부서의 승인이 동시에 일어나면 둘 다 통과할 수 있어, 트랜잭션이 끝날 때까지 하나씩 처리한다 */
    @Transactional
    public void lockDepartment(Long accountId) {
        departmentOf(accountId).ifPresent(department -> jdbc.sql("select 1 from (select pg_advisory_xact_lock(4, ?)) as locked")
                .param(department.intValue())
                .query(Integer.class)
                .single());
    }

    public Coverage check(Long accountId, LocalDate start, LocalDate end) {
        Optional<Long> department = departmentOf(accountId);
        if (department.isEmpty()) {
            return new Coverage(false, List.of());
        }
        List<Long> colleagues = jdbc.sql("""
                select a.id from account a join employee e on e.id = a.employee_id
                where e.department_id = ? and e.status = 'active' and a.id <> ?""")
                .params(department.get(), accountId)
                .query(Long.class)
                .list();
        AttendanceSetting setting = calendar.setting();
        Map<String, String> assigned = calendar.assigned(start, end);
        List<Approval> leaves = approvals.approvedLeaves();
        List<Shortage> shortages = new ArrayList<>();
        for (LocalDate date : start.datesUntil(end.plusDays(1)).limit(MAX_SPAN_DAYS).toList()) {
            String shift = calendar.shiftOf(assigned, accountId, date);
            int minimum = setting.minimumStaff(shift);
            if (minimum == 0) {
                continue;
            }
            long remaining = colleagues.stream()
                    .filter(id -> calendar.shiftOf(assigned, id, date).equals(shift))
                    .filter(id -> leaves.stream().noneMatch(leave -> leave.getRequesterId().equals(id)
                            && !leave.getLeaveStart().isAfter(date) && !leave.getLeaveEnd().isBefore(date)))
                    .count();
            if (remaining < minimum) {
                shortages.add(new Shortage(date.toString(), shift, remaining, minimum));
            }
        }
        return new Coverage(true, shortages);
    }

    private Optional<Long> departmentOf(Long accountId) {
        return jdbc.sql("""
                select e.department_id from account a join employee e on e.id = a.employee_id
                where a.id = ? and e.status = 'active'""")
                .param(accountId)
                .query(Long.class)
                .optional();
    }
}
