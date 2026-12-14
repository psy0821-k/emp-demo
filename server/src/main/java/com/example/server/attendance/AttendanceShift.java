package com.example.server.attendance;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.LocalDate;

/** 근무표에 직접 정한 하루의 근무 */
@Entity
public class AttendanceShift {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long accountId;
    private LocalDate workDate;
    private String shift;

    protected AttendanceShift() {
    }

    AttendanceShift(Long accountId, LocalDate workDate, String shift) {
        this.accountId = accountId;
        this.workDate = workDate;
        this.shift = shift;
    }

    void change(String shift) {
        this.shift = shift;
    }

    Long getAccountId() {
        return accountId;
    }

    LocalDate getWorkDate() {
        return workDate;
    }

    String getShift() {
        return shift;
    }
}
