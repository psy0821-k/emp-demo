package com.example.server.payroll;

import com.example.server.auth.Account;
import com.example.server.auth.DemoAccounts;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * 배포본 체험 계정이 급여 명세서를 볼 수 있게 임금을 넣고 지난달을 마감한다.
 * `APP_SEED_SAMPLE_DATA=true`이고 급여를 한 번도 다루지 않았을 때만 넣는다
 */
@Component
public class SamplePayrollSeeder {

    /** 체험 계정 순서(팀장, 직원)의 연봉과 수당 */
    private static final List<Map<String, Object>> WAGES = List.of(wage(54_000_000, 200_000), wage(36_000_000, 100_000));

    private final PayrollStore store;
    private final PayrollService payroll;
    private final DemoAccounts demoAccounts;
    private final boolean isEnabled;

    SamplePayrollSeeder(PayrollStore store, PayrollService payroll, DemoAccounts demoAccounts,
            @Value("${app.seed-sample-data}") boolean isEnabled) {
        this.store = store;
        this.payroll = payroll;
        this.demoAccounts = demoAccounts;
        this.isEnabled = isEnabled;
    }

    /** 체험 계정을 만들고 직원에 이은 뒤에 실행한다 */
    @EventListener(ApplicationReadyEvent.class)
    @Order
    @Transactional
    public void seed() {
        List<Account> demos = demoAccounts.accounts();
        boolean isLinked = demos.size() == WAGES.size() && demos.stream().allMatch(account -> account.getEmployeeId() != null);
        if (!isEnabled || !isLinked || !store.wages().isEmpty() || !store.allClosed().isEmpty()) {
            return;
        }
        for (int index = 0; index < demos.size(); index++) {
            payroll.setWage(String.valueOf(demos.get(index).getId()), WAGES.get(index));
        }
        payroll.close(YearMonth.now().minusMonths(1).toString());
    }

    private static Map<String, Object> wage(long annualSalary, long allowance) {
        return Map.of("type", "standard", "annualSalary", annualSalary, "includedHours", 0, "allowance", allowance);
    }
}
