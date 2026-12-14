package com.example.server.auth;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.ApplicationListener;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

/** 권한 확인용 팀장·직원 계정. 로컬 실행(`bootTestRun`)에만 있고 배포본에는 들어가지 않는다 */
@TestConfiguration(proxyBeanMethods = false)
public class TestAccountSeeder {

    private record TestAccount(String loginId, String name, String roleId) {
    }

    private static final List<TestAccount> TEST_ACCOUNTS = List.of(
            new TestAccount("manager01", "시험 팀장", "MANAGER"),
            new TestAccount("staff01", "시험 직원", "STAFF"));

    /** 시작 작업이 모두 끝난 뒤에 만든다. 먼저 만들면 ADMIN 계정이 생성되지 않는다 */
    @Bean
    ApplicationListener<ApplicationReadyEvent> testAccounts(AccountRepository accounts, PasswordEncoder passwords,
            @Value("${app.seed-admin-password}") String password) {
        return event -> {
            if (password.isBlank()) {
                return;
            }
            TEST_ACCOUNTS.stream()
                    .filter(account -> !accounts.existsByLoginIdIgnoreCase(account.loginId()))
                    .forEach(account -> accounts.save(
                            new Account(account.loginId(), account.name(), passwords.encode(password), account.roleId())));
        };
    }
}
