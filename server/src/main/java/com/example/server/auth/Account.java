package com.example.server.auth;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.Duration;
import java.time.Instant;

@Entity
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String loginId;
    private String name;
    private String passwordHash;
    private String roleId;
    private boolean locked;
    private String email = "";
    private Instant lastLoginAt;
    private int failedAttempts;
    private Instant blockedUntil;
    private Long employeeId;

    protected Account() {
    }

    public Account(String loginId, String name, String passwordHash, String roleId) {
        this.loginId = loginId;
        this.name = name;
        this.passwordHash = passwordHash;
        this.roleId = roleId;
    }

    public Long getId() {
        return id;
    }

    public String getLoginId() {
        return loginId;
    }

    public String getName() {
        return name;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public String getRoleId() {
        return roleId;
    }

    public boolean isLocked() {
        return locked;
    }

    public String getEmail() {
        return email;
    }

    public Instant getLastLoginAt() {
        return lastLoginAt;
    }

    void changeProfile(String name, String email, String roleId) {
        this.name = name;
        this.email = email;
        this.roleId = roleId;
    }

    public Long getEmployeeId() {
        return employeeId;
    }

    void linkEmployee(Long employeeId) {
        this.employeeId = employeeId;
    }

    void changePassword(String passwordHash) {
        this.passwordHash = passwordHash;
        clearFailures();
    }

    /** 잠금을 풀면 실패 횟수로 걸린 차단도 함께 푼다 */
    void changeLocked(boolean locked) {
        this.locked = locked;
        if (!locked) {
            clearFailures();
        }
    }

    boolean isBlocked(Instant now) {
        return blockedUntil != null && blockedUntil.isAfter(now);
    }

    /** 연속 실패가 한도에 닿으면 잠시 막고 횟수를 다시 센다 */
    void failLogin(Instant now, int limit, Duration blockTime) {
        failedAttempts++;
        if (failedAttempts >= limit) {
            failedAttempts = 0;
            blockedUntil = now.plus(blockTime);
        }
    }

    void succeedLogin(Instant now) {
        lastLoginAt = now;
        clearFailures();
    }

    private void clearFailures() {
        failedAttempts = 0;
        blockedUntil = null;
    }
}
