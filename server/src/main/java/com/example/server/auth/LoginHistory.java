package com.example.server.auth;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.Instant;

/** 있는 계정에 대한 로그인 시도 한 번. 실패 사유가 없으면 성공이다 */
@Entity
public class LoginHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long accountId;
    private Instant at;
    private String ip;
    private boolean success;
    private String reason;

    protected LoginHistory() {
    }

    LoginHistory(Long accountId, Instant at, String ip, String reason) {
        this.accountId = accountId;
        this.at = at;
        this.ip = ip;
        this.success = reason == null;
        this.reason = reason;
    }

    Instant getAt() {
        return at;
    }

    String getIp() {
        return ip;
    }

    boolean isSuccess() {
        return success;
    }

    String getReason() {
        return reason;
    }
}
