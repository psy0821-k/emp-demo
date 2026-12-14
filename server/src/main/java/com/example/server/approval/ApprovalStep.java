package com.example.server.approval;

import jakarta.persistence.Embeddable;
import java.time.LocalDate;

@Embeddable
public class ApprovalStep {

    private static final String WAITING = "waiting";

    private Long approverId;
    private String approverName;
    private String status;
    private LocalDate decidedAt;
    private String reason;

    protected ApprovalStep() {
    }

    ApprovalStep(Long approverId, String approverName) {
        this(approverId, approverName, WAITING, null, "");
    }

    private ApprovalStep(Long approverId, String approverName, String status, LocalDate decidedAt, String reason) {
        this.approverId = approverId;
        this.approverName = approverName;
        this.status = status;
        this.decidedAt = decidedAt;
        this.reason = reason;
    }

    ApprovalStep decide(boolean isApproved, String decisionReason) {
        return new ApprovalStep(approverId, approverName, isApproved ? "approved" : "rejected", LocalDate.now(), decisionReason);
    }

    boolean isWaiting() {
        return status.equals(WAITING);
    }

    Long getApproverId() {
        return approverId;
    }

    String getApproverName() {
        return approverName;
    }

    String getStatus() {
        return status;
    }

    LocalDate getDecidedAt() {
        return decidedAt;
    }

    String getReason() {
        return reason;
    }
}
