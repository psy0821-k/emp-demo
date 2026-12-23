package com.example.server;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;
import org.junit.jupiter.api.Test;

/** 급여 마감 규칙. 다른 테스트의 명세서 순서에 끼어들지 않게 지난 달을 쓴다 */
class PayrollClosingTests extends ApiTestBase {

    @Test
    void keepsClosedAmounts() throws Exception {
        String admin = adminToken();
        String id = newMember(admin, "ADMIN").id();
        setAnnualSalary(admin, id, 24_000_000);

        create("/payroll/ledger/2001-01/close", admin, Map.of()).andExpect(status().isNoContent());
        create("/payroll/ledger/2001-01/close", admin, Map.of()).andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("이미 마감한 달입니다."));
        setAnnualSalary(admin, id, 36_000_000);

        read("/payroll/ledger?month=2001-01", admin)
                .andExpect(jsonPath("$.lines[?(@.userId=='" + id + "')].annualSalary").value(24_000_000));
    }

    private void setAnnualSalary(String admin, String id, long annualSalary) throws Exception {
        update("/payroll/settings/wages/" + id, admin,
                Map.of("type", "standard", "annualSalary", annualSalary, "includedHours", 0, "allowance", 0))
                .andExpect(status().isNoContent());
    }
}
