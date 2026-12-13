package com.example.server.employee;

import java.time.LocalDate;

/** 검증을 마친 등록, 수정 값 */
record EmployeeInput(String name, Long departmentId, String position, Long positionId, LocalDate joinedAt, String email,
        String phone) {
}
