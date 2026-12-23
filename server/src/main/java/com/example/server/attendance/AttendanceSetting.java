package com.example.server.attendance;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import java.time.LocalTime;

@Entity
public class AttendanceSetting {

    static final int ID = 1;

    /** 근무 한 유형의 시작과 끝. 끝이 시작보다 이르면 다음 날까지다 */
    record Hours(LocalTime start, LocalTime end) {
    }

    @Id
    private int id = ID;
    private boolean judgeLate;
    private int annualDays;
    private LocalTime dayStart;
    private LocalTime dayEnd;
    private LocalTime eveningStart;
    private LocalTime eveningEnd;
    private LocalTime nightStart;
    private LocalTime nightEnd;

    private int minDay;
    private int minEvening;
    private int minNight;

    protected AttendanceSetting() {
    }

    void change(boolean judgeLate, int annualDays, Hours day, Hours evening, Hours night) {
        this.judgeLate = judgeLate;
        this.annualDays = annualDays;
        this.dayStart = day.start();
        this.dayEnd = day.end();
        this.eveningStart = evening.start();
        this.eveningEnd = evening.end();
        this.nightStart = night.start();
        this.nightEnd = night.end();
    }

    void changeMinimumStaff(int day, int evening, int night) {
        this.minDay = day;
        this.minEvening = evening;
        this.minNight = night;
    }

    /** 근무조의 최소 인원. 휴무일이거나 정하지 않았으면 0 */
    int minimumStaff(String shift) {
        return switch (shift) {
            case "day" -> minDay;
            case "evening" -> minEvening;
            case "night" -> minNight;
            default -> 0;
        };
    }

    boolean isJudgeLate() {
        return judgeLate;
    }

    int getAnnualDays() {
        return annualDays;
    }

    Hours hours(String shift) {
        return switch (shift) {
            case "evening" -> new Hours(eveningStart, eveningEnd);
            case "night" -> new Hours(nightStart, nightEnd);
            default -> new Hours(dayStart, dayEnd);
        };
    }
}
