package com.example.server.attendance;

import org.springframework.data.jpa.repository.JpaRepository;

interface AttendanceSettingRepository extends JpaRepository<AttendanceSetting, Integer> {
}
