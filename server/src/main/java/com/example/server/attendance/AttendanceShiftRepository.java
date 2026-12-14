package com.example.server.attendance;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

interface AttendanceShiftRepository extends JpaRepository<AttendanceShift, Long> {

    List<AttendanceShift> findByWorkDateBetween(LocalDate from, LocalDate to);

    Optional<AttendanceShift> findByAccountIdAndWorkDate(Long accountId, LocalDate workDate);
}
