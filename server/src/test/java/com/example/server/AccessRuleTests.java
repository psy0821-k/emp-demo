package com.example.server;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;
import org.junit.jupiter.api.Test;

/** 잠금과 역할 권한 */
class AccessRuleTests extends ApiTestBase {

    @Test
    void refusesIssuedTokenOfLockedAccount() throws Exception {
        String admin = adminToken();
        Member member = newMember(admin, "ADMIN");
        create("/admin-accounts/" + member.id() + "/lock", admin, Map.of()).andExpect(status().isOk());

        read("/auth/me", member.token()).andExpect(status().isUnauthorized());
    }

    @Test
    void refusesStaffOnManagementApis() throws Exception {
        Member staff = newMember(adminToken(), "STAFF");

        read("/payroll/ledger?month=2001-02", staff.token()).andExpect(status().isForbidden());
        read("/admin-accounts", staff.token()).andExpect(status().isForbidden());
    }

    @Test
    void showsOnlyOwnPayslips() throws Exception {
        String admin = adminToken();
        Member paid = newMember(admin, "STAFF");
        update("/payroll/settings/wages/" + paid.id(), admin,
                Map.of("type", "standard", "annualSalary", 24_000_000, "includedHours", 0, "allowance", 0))
                .andExpect(status().isNoContent());
        create("/payroll/ledger/2001-03/close", admin, Map.of()).andExpect(status().isNoContent());
        Member other = newMember(admin, "STAFF");

        read("/payroll/payslips", other.token()).andExpect(jsonPath("$.length()").value(0));
        read("/payroll/payslips", paid.token()).andExpect(jsonPath("$[?(@.userId!='" + paid.id() + "')]").isEmpty());
    }
}
