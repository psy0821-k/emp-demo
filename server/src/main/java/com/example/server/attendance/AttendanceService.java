package com.example.server.attendance;

import com.example.server.auth.Account;
import com.example.server.auth.AccountRepository;
import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AttendanceService {

    private static final List<String> SHIFTS = List.of("day", "evening", "night", "off");

    private final WorkCalendar calendar;
    private final AttendanceRecordRepository records;
    private final AttendanceShiftRepository shifts;
    private final AccountRepository accounts;

    AttendanceService(WorkCalendar calendar, AttendanceRecordRepository records, AttendanceShiftRepository shifts,
            AccountRepository accounts) {
        this.calendar = calendar;
        this.records = records;
        this.shifts = shifts;
        this.accounts = accounts;
    }

    @Transactional(readOnly = true)
    AttendanceViews.Mine mine(Long me, String month) {
        YearMonth yearMonth = month(month);
        LocalDate today = LocalDate.now();
        int annualDays = calendar.setting().getAnnualDays();
        double usedDays = calendar.usedLeaveDays(yearMonth.getYear()).applyAsDouble(me);
        return new AttendanceViews.Mine(today.toString(), calendar.shiftOf(calendar.assigned(today, today), me, today),
                !records.existsByAccountIdAndWorkDate(me, today), openRecord(me, today) != null,
                calendar.monthRecords(yearMonth).getOrDefault(me, List.of()), annualDays, usedDays, annualDays - usedDays);
    }

    /** 시각은 서버 시각을 쓴다 */
    void clockIn(Long me) {
        LocalDateTime now = now();
        if (records.clockIn(me, now.toLocalDate(), now) == 0) {
            throw ApiException.conflict("오늘은 이미 출근했습니다.");
        }
    }

    void clockOut(Long me) {
        LocalDateTime now = now();
        AttendanceRecord open = openRecord(me, now.toLocalDate());
        if (open == null) {
            throw ApiException.conflict("퇴근할 출근 기록이 없습니다.");
        }
        open.leave(now);
    }

    /** 어제 출근한 야간 근무까지만 퇴근할 수 있다 */
    private AttendanceRecord openRecord(Long me, LocalDate today) {
        return records.findFirstByAccountIdAndClockOutIsNullAndWorkDateGreaterThanEqualOrderByWorkDateDesc(me, today.minusDays(1))
                .orElse(null);
    }

    private static LocalDateTime now() {
        return LocalDateTime.now().truncatedTo(ChronoUnit.MINUTES);
    }

    @Transactional(readOnly = true)
    AttendanceViews.Schedule schedule(String weekStart) {
        LocalDate start = Inputs.date(weekStart).orElseThrow(() -> ApiException.badRequest("조회할 주를 확인해 주세요."));
        List<LocalDate> dates = IntStream.range(0, 7).mapToObj(start::plusDays).toList();
        Map<String, String> assigned = calendar.assigned(start, start.plusDays(6));
        List<AttendanceViews.ScheduleRow> rows = allAccounts().stream()
                .map(account -> new AttendanceViews.ScheduleRow(String.valueOf(account.getId()), account.getName(),
                        dates.stream().map(date -> calendar.shiftOf(assigned, account.getId(), date)).toList()))
                .toList();
        return new AttendanceViews.Schedule(dates.stream().map(LocalDate::toString).toList(),
                dates.stream().map(calendar::holidayName).toList(), rows);
    }

    void setShift(Map<String, Object> body) {
        ApiException invalid = ApiException.badRequest("직원과 날짜를 확인해 주세요.");
        Account account = Inputs.id(Inputs.text(body, "userId")).flatMap(accounts::findById).orElseThrow(() -> invalid);
        LocalDate date = Inputs.date(Inputs.text(body, "date")).orElseThrow(() -> invalid);
        String shift = Inputs.text(body, "shift");
        if (!SHIFTS.contains(shift)) {
            throw ApiException.badRequest("근무 유형을 확인해 주세요.");
        }
        shifts.findByAccountIdAndWorkDate(account.getId(), date)
                .ifPresentOrElse(found -> found.change(shift), () -> shifts.save(new AttendanceShift(account.getId(), date, shift)));
    }

    @Transactional(readOnly = true)
    AttendanceViews.Team team(String month) {
        YearMonth yearMonth = month(month);
        Map<Long, List<AttendanceViews.Day>> monthRecords = calendar.monthRecords(yearMonth);
        var usedDays = calendar.usedLeaveDays(yearMonth.getYear());
        List<AttendanceViews.Member> members = allAccounts().stream()
                .map(account -> {
                    List<AttendanceViews.Day> rows = monthRecords.getOrDefault(account.getId(), List.of());
                    return new AttendanceViews.Member(String.valueOf(account.getId()), account.getName(), rows.size(),
                            rows.stream().filter(AttendanceViews.Day::late).count(),
                            rows.stream().filter(AttendanceViews.Day::early).count(),
                            rows.stream().mapToLong(AttendanceViews.Day::overtimeMinutes).sum(),
                            usedDays.applyAsDouble(account.getId()), rows);
                })
                .toList();
        return new AttendanceViews.Team(members, members.size());
    }

    /** 관리자의 기록 정정. 퇴근 시각이 출근보다 이르면 다음 날로 본다 */
    void correct(String id, Map<String, Object> body) {
        AttendanceRecord record = Inputs.id(id)
                .flatMap(records::findById)
                .orElseThrow(() -> ApiException.notFound("기록을 찾을 수 없습니다."));
        ApiException invalid = ApiException.badRequest("출근과 퇴근 시각을 확인해 주세요.");
        LocalTime in = time(Inputs.text(body, "clockIn"), invalid);
        LocalTime out = time(Inputs.text(body, "clockOut"), invalid);
        String note = Inputs.limit(Inputs.text(body, "note"), 200);
        if (note.isEmpty()) {
            throw ApiException.badRequest("고치는 사유를 입력해 주세요.");
        }
        LocalDate outDate = record.getWorkDate().plusDays(out.isAfter(in) ? 0 : 1);
        record.correct(record.getWorkDate().atTime(in), outDate.atTime(out), note);
    }

    @Transactional(readOnly = true)
    AttendanceViews.Settings settings() {
        AttendanceSetting setting = calendar.setting();
        return new AttendanceViews.Settings(setting.isJudgeLate(), setting.getAnnualDays(), new AttendanceViews.Shifts(
                view(setting.hours("day")), view(setting.hours("evening")), view(setting.hours("night"))),
                new AttendanceViews.MinimumStaff(setting.minimumStaff("day"), setting.minimumStaff("evening"),
                        setting.minimumStaff("night")));
    }

    void saveSettings(Map<String, Object> body) {
        if (!(body.get("judgeLate") instanceof Boolean judgeLate)) {
            throw ApiException.badRequest("설정을 확인해 주세요.");
        }
        int annualDays = Inputs.integer(body.get("annualDays"), 0, 365)
                .orElseThrow(() -> ApiException.badRequest("연차 일수를 확인해 주세요."));
        Map<String, Object> hours = Inputs.object(body.get("shifts")).orElse(Map.of());
        calendar.setting().change(judgeLate, annualDays, hours(hours.get("day")), hours(hours.get("evening")), hours(hours.get("night")));
        // 보내지 않으면 그대로 둔다
        if (body.containsKey("minimumStaff")) {
            Map<String, Object> minimum = Inputs.object(body.get("minimumStaff")).orElse(Map.of());
            calendar.setting().changeMinimumStaff(staff(minimum.get("day")), staff(minimum.get("evening")),
                    staff(minimum.get("night")));
        }
    }

    private static int staff(Object raw) {
        return Inputs.integer(raw, 0, 100).orElseThrow(() -> ApiException.badRequest("최소 인원을 확인해 주세요."));
    }

    private static AttendanceSetting.Hours hours(Object raw) {
        ApiException invalid = ApiException.badRequest("근무 시간을 확인해 주세요.");
        Map<String, Object> value = Inputs.object(raw).orElseThrow(() -> invalid);
        LocalTime start = time(Inputs.text(value, "start"), invalid);
        LocalTime end = time(Inputs.text(value, "end"), invalid);
        if (start.equals(end)) {
            throw invalid;
        }
        return new AttendanceSetting.Hours(start, end);
    }

    /** HH:mm만 읽는다 */
    private static LocalTime time(String value, ApiException invalid) {
        if (!value.matches("([01]\\d|2[0-3]):[0-5]\\d")) {
            throw invalid;
        }
        return LocalTime.parse(value);
    }

    private static AttendanceViews.Hours view(AttendanceSetting.Hours hours) {
        return new AttendanceViews.Hours(hours.start().toString(), hours.end().toString());
    }

    private static YearMonth month(String value) {
        try {
            if (value != null && value.matches("\\d{4}-\\d{2}")) {
                return YearMonth.parse(value);
            }
        } catch (DateTimeParseException error) {
            // 없는 달은 아래에서 거절한다
        }
        throw ApiException.badRequest("조회할 달을 확인해 주세요.");
    }

    private List<Account> allAccounts() {
        return accounts.findAll(Sort.by("id"));
    }
}
