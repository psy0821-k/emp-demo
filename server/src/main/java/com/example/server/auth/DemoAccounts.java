package com.example.server.auth;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * 배포본을 둘러보는 사람이 함께 쓰는 팀장·직원 계정. 비밀번호(APP_DEMO_PASSWORD)를 설정했을 때만 만든다.
 * 비밀번호가 공개되므로 관리자 계정은 만들지 않는다
 */
@Component
class DemoAccounts {

    private record DemoAccount(String loginId, String name, String roleId) {
    }

    /** 화면의 로그인 안내(src/configs/auth-config.ts)와 같은 아이디다 */
    private static final List<DemoAccount> ACCOUNTS = List.of(
            new DemoAccount("manager01", "체험 팀장", "MANAGER"),
            new DemoAccount("staff01", "체험 직원", "STAFF"));

    private final AccountRepository accounts;
    private final PasswordEncoder passwords;
    private final String password;

    DemoAccounts(AccountRepository accounts, PasswordEncoder passwords, @Value("${app.demo-password}") String password) {
        this.accounts = accounts;
        this.passwords = passwords;
        this.password = password;
    }

    /** 함께 쓰는 계정이라 한 사람이 비밀번호를 바꾸면 다른 사람이 못 들어온다 */
    boolean isShared(String loginId) {
        return !password.isBlank() && ACCOUNTS.stream().anyMatch(account -> account.loginId().equalsIgnoreCase(loginId));
    }

    /** ADMIN을 만드는 시작 작업이 끝난 뒤에 만든다. 먼저 만들면 ADMIN 계정이 생성되지 않는다 */
    @EventListener(ApplicationReadyEvent.class)
    void seed() {
        if (password.isBlank()) {
            return;
        }
        ACCOUNTS.stream()
                .filter(account -> !accounts.existsByLoginIdIgnoreCase(account.loginId()))
                .forEach(account -> accounts.save(
                        new Account(account.loginId(), account.name(), passwords.encode(password), account.roleId())));
    }
}
