package com.example.server.attendance;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {

    List<AttendanceRecord> findByWorkDateBetweenOrderByWorkDateDesc(LocalDate from, LocalDate to);

    /** 아직 퇴근하지 않은 기록 */
    Optional<AttendanceRecord> findFirstByAccountIdAndClockOutIsNullAndWorkDateGreaterThanEqualOrderByWorkDateDesc(Long accountId,
            LocalDate since);

    boolean existsByAccountIdAndWorkDate(Long accountId, LocalDate workDate);

    /** 동시에 눌러도 하루에 한 번만 출근한다. 이미 있으면 0 */
    @Modifying
    @Query(value = "insert into attendance_record (account_id, work_date, clock_in) values (:accountId, :workDate, :clockIn) "
            + "on conflict (account_id, work_date) do nothing", nativeQuery = true)
    int clockIn(Long accountId, LocalDate workDate, LocalDateTime clockIn);
}
