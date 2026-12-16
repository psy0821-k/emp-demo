package com.example.server.auth;

import java.time.Instant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, String> {

    void deleteByAccountId(Long accountId);

    /** 지금 쓰는 토큰만 남기고 이 계정의 다른 로그인을 끊는다 */
    void deleteByAccountIdAndTokenHashNot(Long accountId, String tokenHash);

    void deleteByAccountIdAndExpiresAtBefore(Long accountId, Instant now);
}
