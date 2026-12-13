package com.example.server.auth;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import java.time.Instant;

/** 리프레시 토큰은 원문 대신 해시를 저장한다 */
@Entity
public class RefreshToken {

    @Id
    private String tokenHash;
    private Long accountId;
    private Instant expiresAt;

    protected RefreshToken() {
    }

    public RefreshToken(String tokenHash, Long accountId, Instant expiresAt) {
        this.tokenHash = tokenHash;
        this.accountId = accountId;
        this.expiresAt = expiresAt;
    }

    public Long getAccountId() {
        return accountId;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }
}
