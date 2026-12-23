package com.example.server.attendance;

import com.example.server.approval.Approval;
import com.example.server.approval.ApprovalRepository;
import java.time.DayOfWeek;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.function.ToDoubleFunction;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 근무 유형, 근태 판정, 연차 계산. 급여도 여기의 초과 시간을 쓴다 */
@Service
@Transactional(readOnly = true)
public class WorkCalendar {

    private static final int OVERTIME_UNIT = 30;
    private static final int MAX_LEAVE_SPAN_DAYS = 366;
    private static final DateTimeFormatter STAMP = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final AttendanceRecordRepository records;
    private final AttendanceShiftRepository shifts;
    private final AttendanceSettingRepository settings;
    private final ApprovalRepository approvals;
    private final HolidayCalendar holidays;

    WorkCalendar(AttendanceRecordRepository records, AttendanceShiftRepository shifts, AttendanceSettingRepository settings,
            ApprovalRepository approvals, HolidayCalendar holidays) {
        this.records = records;
        this.shifts = shifts;
        this.settings = settings;
        this.approvals = approvals;
        this.holidays = holidays;
    }

    AttendanceSetting setting() {
        return settings.findById(AttendanceSetting.ID).orElseThrow();
    }

    String holidayName(LocalDate date) {
        return holidays.nameOf(date);
    }

    /** 근무표에 직접 정한 근무. 키는 {@link #key} */
    Map<String, String> assigned(LocalDate from, LocalDate to) {
        return shifts.findByWorkDateBetween(from, to).stream()
                .collect(Collectors.toMap(shift -> key(shift.getAccountId(), shift.getWorkDate()), AttendanceShift::getShift));
    }

    private static String key(Long accountId, LocalDate date) {
        return accountId + "|" + date;
    }

    /** 근무표에 없는 날은 평일은 주간, 주말과 공휴일은 휴무 */
    String shiftOf(Map<String, String> assigned, Long accountId, LocalDate date) {
        String shift = assigned.get(key(accountId, date));
        if (shift != null) {
            return shift;
        }
        boolean isWeekend = date.getDayOfWeek() == DayOfWeek.SATURDAY || date.getDayOfWeek() == DayOfWeek.SUNDAY;
        return isWeekend || !holidays.nameOf(date).isEmpty() ? "off" : "day";
    }

    /** 근무 시간, 지각, 조퇴, 초과 시간(30분 단위 버림). 휴무일에 일하면 전부 초과다 */
    private AttendanceViews.Day evaluate(AttendanceRecord record, String shift, AttendanceSetting setting) {
        LocalDateTime left = record.getClockOut();
        long worked = left == null ? 0 : minutes(record.getClockIn(), left);
        boolean isLate = false;
        boolean isEarly = false;
        long overtime = floorUnit(worked);
        if (!shift.equals("off")) {
            AttendanceSetting.Hours hours = setting.hours(shift);
            LocalDateTime start = record.getWorkDate().atTime(hours.start());
            LocalDateTime end = record.getWorkDate().plusDays(hours.end().isAfter(hours.start()) ? 0 : 1).atTime(hours.end());
            isLate = setting.isJudgeLate() && record.getClockIn().isAfter(start);
            isEarly = setting.isJudgeLate() && left != null && left.isBefore(end);
            // 근무 종료 뒤에 출근했으면 출근한 때부터 센다
            LocalDateTime overtimeFrom = record.getClockIn().isAfter(end) ? record.getClockIn() : end;
            overtime = left == null ? 0 : floorUnit(minutes(overtimeFrom, left));
        }
        return new AttendanceViews.Day(String.valueOf(record.getId()), record.getWorkDate().toString(), shift,
                STAMP.format(record.getClockIn()), left == null ? null : STAMP.format(left), worked, isLate, isEarly, overtime,
                record.getNote());
    }

    private static long minutes(LocalDateTime from, LocalDateTime to) {
        return Duration.between(from, to).toMinutes();
    }

    private static long floorUnit(long minutes) {
        return Math.max(minutes, 0) / OVERTIME_UNIT * OVERTIME_UNIT;
    }

    /** 한 달의 판정한 기록을 계정별로(최근 날짜부터) */
    Map<Long, List<AttendanceViews.Day>> monthRecords(YearMonth month) {
        Map<String, String> assigned = assigned(month.atDay(1), month.atEndOfMonth());
        AttendanceSetting setting = setting();
        return records.findByWorkDateBetweenOrderByWorkDateDesc(month.atDay(1), month.atEndOfMonth()).stream()
                .collect(Collectors.groupingBy(AttendanceRecord::getAccountId,
                        Collectors.mapping(record -> evaluate(record, shiftOf(assigned, record.getAccountId(), record.getWorkDate()),
                                setting), Collectors.toList())));
    }

    /** 한 달의 계정별 초과 근무 시간 */
    public Map<Long, Double> overtimeHours(YearMonth month) {
        return monthRecords(month).entrySet().stream()
                .collect(Collectors.toMap(Map.Entry::getKey,
                        entry -> entry.getValue().stream().mapToLong(AttendanceViews.Day::overtimeMinutes).sum() / 60.0));
    }

    /** 한 해에 쓴 연차. 연차는 휴무일을 뺀 일수, 반차는 0.5일, 병가는 빼지 않는다. 최종 승인된 휴가만 센다 */
    ToDoubleFunction<Long> usedLeaveDays(int year) {
        Map<String, String> assigned = assigned(LocalDate.of(year, 1, 1), LocalDate.of(year, 12, 31));
        List<Approval> leaves = approvals.approvedLeaves().stream().filter(doc -> !doc.getLeaveType().equals("sick")).toList();
        return accountId -> leaves.stream()
                .filter(doc -> doc.getRequesterId().equals(accountId))
                .mapToDouble(doc -> leaveDays(assigned, accountId, doc.getLeaveType(), doc.getLeaveStart(), doc.getLeaveEnd(), year))
                .sum();
    }

    /** 이 휴가를 더해도 연차가 남는지. 결재를 기다리는 휴가도 함께 빼고, 병가는 세지 않는다 */
    public boolean hasLeaveBalance(Long accountId, String type, LocalDate start, LocalDate end) {
        if (type.equals("sick")) {
            return true;
        }
        int annualDays = setting().getAnnualDays();
        List<Approval> others = approvals.findByRequesterIdAndLeaveTypeNotNull(accountId).stream()
                .filter(doc -> doc.isActive() && !doc.getLeaveType().equals("sick"))
                .toList();
        return IntStream.rangeClosed(start.getYear(), end.getYear()).allMatch(year -> {
            Map<String, String> assigned = assigned(LocalDate.of(year, 1, 1), LocalDate.of(year, 12, 31));
            double taken = others.stream()
                    .mapToDouble(doc -> leaveDays(assigned, accountId, doc.getLeaveType(), doc.getLeaveStart(),
                            doc.getLeaveEnd(), year))
                    .sum();
            return taken + leaveDays(assigned, accountId, type, start, end, year) <= annualDays;
        });
    }

    /** 휴가 한 건이 그 해에 쓰는 일수. 휴무일은 빼고 반차는 0.5일이다 */
    private double leaveDays(Map<String, String> assigned, Long accountId, String type, LocalDate start, LocalDate end,
            int year) {
        long workDays = start.datesUntil(end.plusDays(1))
                .limit(MAX_LEAVE_SPAN_DAYS)
                .filter(date -> date.getYear() == year && !shiftOf(assigned, accountId, date).equals("off"))
                .count();
        return type.equals("half") ? workDays * 0.5 : workDays;
    }
}
