package com.example.server;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;

/** 급여 명세서의 소속, 직급, 입사일은 계정에 연결한 직원 정보다 */
class PayslipProfileTests extends ApiTestBase {

    @Autowired
    private JdbcClient jdbc;

    @Test
    void showsLinkedEmployeeProfile() throws Exception {
        String admin = adminToken();
        String id = newMember(admin, "ADMIN").id();
        long employee = jdbc.sql("""
                insert into employee (status, name, department_id, position, joined_at, email, phone)
                values ('active', '간호사', 5, '대리', date '2024-01-02', '', '') returning id""")
                .query(Long.class)
                .single();
        jdbc.sql("update account set employee_id = ? where id = ?").params(employee, Long.parseLong(id)).update();
        update("/payroll/settings/wages/" + id, admin,
                Map.of("type", "standard", "annualSalary", 24_000_000, "includedHours", 0, "allowance", 0))
                .andExpect(status().isNoContent());

        String line = "$.lines[?(@.userId=='" + id + "')]";
        read("/payroll/ledger?month=2002-01", admin)
                .andExpect(jsonPath(line + ".department").value("내과병동"))
                .andExpect(jsonPath(line + ".position").value("대리"))
                .andExpect(jsonPath(line + ".joinedAt").value("2024-01-02"));
    }
}
