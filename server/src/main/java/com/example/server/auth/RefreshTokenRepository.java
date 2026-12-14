package com.example.server.auth;

import java.time.Instant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, String> {

    void deleteByAccountId(Long accountId);

    void deleteByAccountIdAndExpiresAtBefore(Long accountId, Instant now);
}
