package com.example.server.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** 계정이 하나도 없고 비밀번호가 주어졌을 때만 ADMIN 계정을 만든다 */
@Component
public class AdminSeeder implements ApplicationRunner {

    private final AccountRepository accounts;
    private final PasswordEncoder passwords;
    private final String password;

    public AdminSeeder(AccountRepository accounts, PasswordEncoder passwords,
            @Value("${app.seed-admin-password}") String password) {
        this.accounts = accounts;
        this.passwords = passwords;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments arguments) {
        if (!password.isBlank() && accounts.count() == 0) {
            accounts.save(new Account("ADMIN", "관리자", passwords.encode(password), "ADMIN"));
        }
    }
}
