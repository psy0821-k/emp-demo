package com.example.server.approval;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/** 결재 문서. 결재자 순서대로 처리한다 */
@Entity
public class Approval {

    static final String PENDING = "pending";
    static final String APPROVED = "approved";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String form;
    private String title;
    private String content;
    private String leaveType;
    private LocalDate leaveStart;
    private LocalDate leaveEnd;
    private LocalDate usedAt;
    private Long amount;
    private String category;
    private String receiptName;
    private String receiptData;
    private Long requesterId;
    private String requesterName;
    private LocalDate createdAt;
    private String status = PENDING;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "approval_step", joinColumns = @JoinColumn(name = "approval_id"))
    @OrderColumn(name = "step_order")
    private List<ApprovalStep> steps = new ArrayList<>();

    protected Approval() {
    }

    Approval(ApprovalInput input, Long requesterId, String requesterName, List<ApprovalStep> steps) {
        this.form = input.form();
        this.title = input.title();
        this.content = input.content();
        if (input.leave() != null) {
            this.leaveType = input.leave().type();
            this.leaveStart = input.leave().startDate();
            this.leaveEnd = input.leave().endDate();
        }
        if (input.expense() != null) {
            this.usedAt = input.expense().usedAt();
            this.amount = input.expense().amount();
            this.category = input.expense().category();
            this.receiptName = input.expense().receiptName();
            this.receiptData = input.expense().receiptData();
        }
        this.requesterId = requesterId;
        this.requesterName = requesterName;
        this.createdAt = LocalDate.now();
        this.steps = new ArrayList<>(steps);
    }

    /** 지금 결재할 차례의 단계 번호. 끝난 문서면 -1 */
    private int currentStep() {
        if (!status.equals(PENDING)) {
            return -1;
        }
        for (int index = 0; index < steps.size(); index++) {
            if (steps.get(index).isWaiting()) {
                return index;
            }
        }
        return -1;
    }

    /** 지금 결재할 차례인 사람. 끝난 문서면 null */
    Long currentApproverId() {
        int index = currentStep();
        return index < 0 ? null : steps.get(index).getApproverId();
    }

    /** 회수를 알릴 대상 */
    Long firstApproverId() {
        return steps.getFirst().getApproverId();
    }

    boolean canDecide(Long accountId) {
        int index = currentStep();
        return index >= 0 && steps.get(index).getApproverId().equals(accountId);
    }

    private boolean isUntouched() {
        return status.equals(PENDING) && steps.stream().allMatch(ApprovalStep::isWaiting);
    }

    boolean canWithdraw(Long accountId) {
        return requesterId.equals(accountId) && isUntouched();
    }

    boolean canCopy(Long accountId) {
        return requesterId.equals(accountId) && (status.equals("rejected") || status.equals("withdrawn"));
    }

    /** 신청자, 이미 처리한 결재자, 지금 차례인 결재자만 볼 수 있다 */
    boolean canView(Long accountId) {
        return requesterId.equals(accountId) || canDecide(accountId)
                || steps.stream().anyMatch(step -> step.getApproverId().equals(accountId) && !step.isWaiting());
    }

    /** 반려는 그대로 끝나고, 마지막 결재자가 승인하면 승인으로 끝난다 */
    void decide(boolean isApproved, String reason) {
        int index = currentStep();
        steps.set(index, steps.get(index).decide(isApproved, reason));
        status = !isApproved ? "rejected" : index == steps.size() - 1 ? APPROVED : PENDING;
    }

    boolean isPending() {
        return status.equals(PENDING);
    }

    /** 승인됐거나 결재를 기다리는 문서. 반려와 회수한 문서는 빠진다 */
    public boolean isActive() {
        return status.equals(PENDING) || status.equals(APPROVED);
    }

    boolean isRequestedBy(Long accountId) {
        return requesterId.equals(accountId);
    }

    /** 첫 승인 전까지만 회수한다 */
    boolean withdraw() {
        if (!isUntouched()) {
            return false;
        }
        status = "withdrawn";
        return true;
    }

    public Long getId() {
        return id;
    }

    /** 문서 번호는 저장할 때 정해지는 id로 만든다 */
    public String getNumber() {
        return "AP-%04d".formatted(id);
    }

    String getForm() {
        return form;
    }

    public String getTitle() {
        return title;
    }

    String getContent() {
        return content;
    }

    public String getLeaveType() {
        return leaveType;
    }

    public LocalDate getLeaveStart() {
        return leaveStart;
    }

    public LocalDate getLeaveEnd() {
        return leaveEnd;
    }

    public LocalDate getUsedAt() {
        return usedAt;
    }

    public Long getAmount() {
        return amount;
    }

    public String getCategory() {
        return category;
    }

    public String getReceiptName() {
        return receiptName;
    }

    public String getReceiptData() {
        return receiptData;
    }

    public Long getRequesterId() {
        return requesterId;
    }

    public String getRequesterName() {
        return requesterName;
    }

    LocalDate getCreatedAt() {
        return createdAt;
    }

    String getStatus() {
        return status;
    }

    List<ApprovalStep> getSteps() {
        return steps;
    }
}
