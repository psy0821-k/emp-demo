package com.example.server;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** 회계 원장. 다른 테스트와 겹치지 않게 테스트마다 서로 다른 옛 달을 쓴다 */
class AccountingTests extends ApiTestBase {

    @Test
    void keepsOnlyBalancedJournals() throws Exception {
        String admin = adminToken();

        create("/accounting/journals", admin, journal("1998-03-10", 50_000, 40_000))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("차변 합과 대변 합이 같아야 합니다."));
        create("/accounting/journals", admin, journal("1998-03-10", 50_000, 50_000)).andExpect(status().isNoContent());

        read("/accounting/journals?month=1998-03", admin)
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].lines[0].accountName").value("재료비"))
                .andExpect(jsonPath("$[0].lines[1].credit").value(50_000));
    }

    @Test
    void showsBalancesUpToTheMonth() throws Exception {
        String admin = adminToken();
        create("/accounting/journals", admin, journal("1990-01-10", 30_000, 30_000)).andExpect(status().isNoContent());
        create("/accounting/journals", admin, journal("1990-02-10", 20_000, 20_000)).andExpect(status().isNoContent());

        read("/accounting/trial-balance?month=1990-02", admin)
                .andExpect(jsonPath("$.rows[?(@.code=='520')].balance").value(50_000))
                .andExpect(jsonPath("$.totalDebit").value(50_000))
                .andExpect(jsonPath("$.totalCredit").value(50_000));
        read("/accounting/accounts/520/ledger?month=1990-02", admin)
                .andExpect(jsonPath("$.opening").value(30_000))
                .andExpect(jsonPath("$.lines.length()").value(1))
                .andExpect(jsonPath("$.lines[0].balance").value(50_000));
    }

    @Test
    void postsPayrollCloseAndReversesOnReopen() throws Exception {
        String admin = adminToken();
        String id = newMember(admin, "ADMIN").id();
        update("/payroll/settings/wages/" + id, admin,
                Map.of("type", "standard", "annualSalary", 24_000_000, "includedHours", 0, "allowance", 0))
                .andExpect(status().isNoContent());

        create("/payroll/ledger/1999-04/close", admin, Map.of()).andExpect(status().isNoContent());
        read("/accounting/journals?month=1999-04", admin)
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].source").value("payroll"));

        create("/payroll/ledger/1999-04/reopen", admin, Map.of()).andExpect(status().isNoContent());
        read("/accounting/journals?month=1999-04", admin).andExpect(jsonPath("$.length()").value(2));
        // 반대 전표까지 더하면 급여 계정의 그달 증감은 0이다
        read("/accounting/accounts/510/ledger?month=1999-04", admin)
                .andExpect(jsonPath("$.lines.length()").value(2))
                .andExpect(jsonPath("$.lines[1].balance").value(0));
    }

    @Test
    void letsManagersOnlyRead() throws Exception {
        String admin = adminToken();
        String manager = newMember(admin, "MANAGER").token();
        String staff = newMember(admin, "STAFF").token();

        read("/accounting/trial-balance?month=1998-03", manager).andExpect(status().isOk());
        create("/accounting/journals", manager, journal("1998-03-11", 1_000, 1_000)).andExpect(status().isForbidden());
        read("/accounting/trial-balance?month=1998-03", staff).andExpect(status().isForbidden());
    }

    private static Map<String, Object> journal(String date, long debit, long credit) {
        return Map.of("date", date, "description", "의료 소모품 구입", "lines", List.of(
                Map.of("accountCode", "520", "debit", debit, "credit", 0),
                Map.of("accountCode", "102", "debit", 0, "credit", credit)));
    }
}
