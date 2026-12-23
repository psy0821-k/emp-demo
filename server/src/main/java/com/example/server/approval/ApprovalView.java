package com.example.server.approval;

import com.example.server.attendance.ShiftCoverage;
import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

record ApprovalView(String id, String number, String form, String title, String content, Leave leave, Expense expense,
        String requesterId, String requesterName, String createdAt, String status, List<Step> steps, boolean canDecide,
        boolean canWithdraw, boolean canCopy,
        @JsonInclude(JsonInclude.Include.NON_NULL) ShiftCoverage.Coverage coverage) {

    record Leave(String type, String startDate, String endDate) {
    }

    /** 영수증이 없으면 항목 자체를 뺀다 */
    record Expense(String usedAt, long amount, String category, @JsonInclude(JsonInclude.Include.NON_NULL) Receipt receipt) {
    }

    record Receipt(String name, String dataUrl) {
    }

    record Step(String approverId, String approverName, String status, String decidedAt, String reason) {
    }

    static ApprovalView of(Approval doc, Long viewerId) {
        return of(doc, viewerId, null);
    }

    static ApprovalView of(Approval doc, Long viewerId, ShiftCoverage.Coverage coverage) {
        Leave leave = doc.getLeaveType() == null ? null
                : new Leave(doc.getLeaveType(), doc.getLeaveStart().toString(), doc.getLeaveEnd().toString());
        Receipt receipt = doc.getReceiptName() == null ? null : new Receipt(doc.getReceiptName(), doc.getReceiptData());
        Expense expense = doc.getAmount() == null ? null
                : new Expense(doc.getUsedAt().toString(), doc.getAmount(), doc.getCategory(), receipt);
        List<Step> steps = doc.getSteps().stream()
                .map(step -> new Step(String.valueOf(step.getApproverId()), step.getApproverName(), step.getStatus(),
                        step.getDecidedAt() == null ? null : step.getDecidedAt().toString(), step.getReason()))
                .toList();
        return new ApprovalView(String.valueOf(doc.getId()), doc.getNumber(), doc.getForm(), doc.getTitle(), doc.getContent(),
                leave, expense, String.valueOf(doc.getRequesterId()), doc.getRequesterName(), doc.getCreatedAt().toString(),
                doc.getStatus(), steps, doc.canDecide(viewerId), doc.canWithdraw(viewerId), doc.canCopy(viewerId), coverage);
    }
}
