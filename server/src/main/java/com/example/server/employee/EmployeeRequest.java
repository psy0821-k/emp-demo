package com.example.server.employee;

/** 등록, 수정 요청. 사번, 재직 상태, 퇴사 정보는 서버가 정하므로 받지 않는다 */
record EmployeeRequest(String name, String departmentId, String position, String positionId, String joinedAt, String email,
        String phone) {
}
