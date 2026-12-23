package com.example.server.approval;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface ApprovalRepository extends JpaRepository<Approval, Long> {

    List<Approval> findAllByOrderByIdDesc();

    /** 결재와 회수가 겹치지 않게 문서를 잠그고 읽는다 */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select approval from Approval approval where approval.id = :id")
    Optional<Approval> findForUpdate(Long id);

    /** 최종 승인된 휴가 */
    List<Approval> findByStatusAndLeaveTypeNotNull(String status);

    /** 한 사람의 휴가 신청(상태와 관계없이 전부) */
    List<Approval> findByRequesterIdAndLeaveTypeNotNull(Long requesterId);

    /** 최종 승인된 지출 */
    List<Approval> findByStatusAndAmountNotNull(String status);

    default List<Approval> approvedLeaves() {
        return findByStatusAndLeaveTypeNotNull(Approval.APPROVED);
    }

    default List<Approval> approvedExpenses() {
        return findByStatusAndAmountNotNull(Approval.APPROVED);
    }
}
