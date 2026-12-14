package com.example.server.expense;

import java.time.LocalDate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

interface ExpensePaymentRepository extends JpaRepository<ExpensePayment, Long> {

    /** 동시에 눌러도 한 번만 들어간다. 이미 지급했으면 0 */
    @Modifying
    @Query(value = "insert into expense_payment (approval_id, paid_at) values (:approvalId, :paidAt) on conflict do nothing",
            nativeQuery = true)
    int pay(Long approvalId, LocalDate paidAt);
}
