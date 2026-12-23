package com.example.server.attendance;

import java.util.List;

/** 근태 응답의 모양 */
final class AttendanceViews {

    record Day(String id, String date, String shift, String clockIn, String clockOut, long workedMinutes, boolean late,
            boolean early, long overtimeMinutes, String note) {
    }

    record Mine(String today, String shift, boolean canClockIn, boolean canClockOut, List<Day> records, int annualDays,
            double usedDays, double remainingDays) {
    }

    record Schedule(List<String> dates, List<String> holidayNames, List<ScheduleRow> rows) {
    }

    record ScheduleRow(String userId, String name, List<String> shifts) {
    }

    record Team(List<Member> items, long totalCount) {
    }

    record Member(String userId, String name, int workDays, long lateCount, long earlyCount, long overtimeMinutes, double usedDays,
            List<Day> records) {
    }

    record Hours(String start, String end) {
    }

    record Shifts(Hours day, Hours evening, Hours night) {
    }

    record MinimumStaff(int day, int evening, int night) {
    }

    record Settings(boolean judgeLate, int annualDays, Shifts shifts, MinimumStaff minimumStaff) {
    }

    private AttendanceViews() {
    }
}
