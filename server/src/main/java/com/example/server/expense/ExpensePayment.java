package com.example.server.expense;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import java.time.LocalDate;

/** 지급한 경비. 결재 문서 하나에 한 번만 지급한다 */
@Entity
public class ExpensePayment {

    @Id
    private Long approvalId;
    private LocalDate paidAt;

    protected ExpensePayment() {
    }

    ExpensePayment(Long approvalId, LocalDate paidAt) {
        this.approvalId = approvalId;
        this.paidAt = paidAt;
    }

    Long getApprovalId() {
        return approvalId;
    }

    LocalDate getPaidAt() {
        return paidAt;
    }
}
