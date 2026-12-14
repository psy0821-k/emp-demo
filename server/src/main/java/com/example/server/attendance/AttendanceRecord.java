package com.example.server.attendance;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
public class AttendanceRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long accountId;
    /** 출근한 날짜. 야간 근무는 다음 날 퇴근해도 이 날짜다 */
    private LocalDate workDate;
    private LocalDateTime clockIn;
    private LocalDateTime clockOut;
    /** 관리자가 고쳤으면 그 사유 */
    private String note = "";

    protected AttendanceRecord() {
    }

    void leave(LocalDateTime now) {
        this.clockOut = now;
    }

    void correct(LocalDateTime clockIn, LocalDateTime clockOut, String note) {
        this.clockIn = clockIn;
        this.clockOut = clockOut;
        this.note = note;
    }

    Long getId() {
        return id;
    }

    Long getAccountId() {
        return accountId;
    }

    LocalDate getWorkDate() {
        return workDate;
    }

    LocalDateTime getClockIn() {
        return clockIn;
    }

    LocalDateTime getClockOut() {
        return clockOut;
    }

    String getNote() {
        return note;
    }
}
