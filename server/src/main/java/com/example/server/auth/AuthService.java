package com.example.server.auth;

import com.example.server.common.ApiException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    static final Duration REMEMBERED_LOGIN = Duration.ofDays(7);
    private static final Duration SHORT_LOGIN = Duration.ofHours(8);
    private static final Duration ACCESS_TOKEN_LIFETIME = Duration.ofMinutes(15);
    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final Duration BLOCK_TIME = Duration.ofMinutes(15);
    /** BCrypt가 받는 비밀번호의 최대 바이트 수 */
    private static final int PASSWORD_MAX_BYTES = 72;

    public record User(String id, String loginId, String name, RoleName role, Map<String, Map<String, Integer>> permissions) {
    }

    public record RoleName(String id, String name) {
    }

    public record Login(String accessToken, String refreshToken, User user) {
    }

    private final AccountRepository accounts;
    private final RefreshTokenRepository refreshTokens;
    private final LoginHistoryRepository history;
    private final PasswordEncoder passwords;
    private final JwtEncoder jwtEncoder;
    private final Roles roles;
    private final DemoAccounts demoAccounts;
    private final SecureRandom random = new SecureRandom();
    /** 없는 아이디도 해시를 비교해 응답 시간으로 아이디 존재를 알 수 없게 한다 */
    private final String dummyHash;

    public AuthService(AccountRepository accounts, RefreshTokenRepository refreshTokens, LoginHistoryRepository history,
            PasswordEncoder passwords, JwtEncoder jwtEncoder, Roles roles, DemoAccounts demoAccounts) {
        this.demoAccounts = demoAccounts;
        this.accounts = accounts;
        this.refreshTokens = refreshTokens;
        this.history = history;
        this.passwords = passwords;
        this.jwtEncoder = jwtEncoder;
        this.roles = roles;
        this.dummyHash = passwords.encode("unknown");
    }

    /** 실패해도 시도 횟수와 이력은 남겨야 하므로 ApiException에는 되돌리지 않는다 */
    @Transactional(noRollbackFor = ApiException.class)
    public Login login(String loginId, String password, boolean rememberMe, String ip) {
        Account account = accounts.findForLogin(loginId).orElse(null);
        Instant now = Instant.now();
        boolean isTooLong = password.getBytes(StandardCharsets.UTF_8).length > PASSWORD_MAX_BYTES;
        boolean isMatch = passwords.matches(isTooLong ? "" : password, account == null ? dummyHash : account.getPasswordHash());
        if (account == null) {
            throw loginFailure();
        }
        String reason = account.isLocked() ? "잠긴 계정"
                : account.isBlocked(now) ? "로그인 시도 초과"
                : isTooLong || !isMatch ? "비밀번호 불일치" : null;
        history.save(new LoginHistory(account.getId(), now, ip, reason));
        if (reason != null) {
            if (reason.equals("비밀번호 불일치")) {
                account.failLogin(now, MAX_FAILED_ATTEMPTS, BLOCK_TIME);
            }
            throw loginFailure();
        }
        account.succeedLogin(now);
        refreshTokens.deleteByAccountIdAndExpiresAtBefore(account.getId(), now);
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String refreshToken = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        Instant expiresAt = now.plus(rememberMe ? REMEMBERED_LOGIN : SHORT_LOGIN);
        refreshTokens.save(new RefreshToken(hash(refreshToken), account.getId(), expiresAt));
        return new Login(accessToken(account), refreshToken, toUser(account));
    }

    /** 리프레시 토큰은 교체하지 않는다. 여러 탭이 동시에 갱신해도 로그아웃되지 않고, 로그아웃하면 폐기한다 */
    @Transactional(readOnly = true)
    public String refresh(String refreshToken) {
        return refreshTokens.findById(hash(refreshToken))
                .filter(token -> token.getExpiresAt().isAfter(Instant.now()))
                .flatMap(token -> accounts.findById(token.getAccountId()))
                .filter(account -> !account.isLocked())
                .map(this::accessToken)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다."));
    }

    /**
     * 본인 비밀번호를 바꾸고 지금 로그인 외의 로그인은 끊는다.
     * 현재 비밀번호가 틀려도 시도 횟수는 남겨야 하므로 ApiException에는 되돌리지 않는다
     */
    @Transactional(noRollbackFor = ApiException.class)
    public void changePassword(Long accountId, String currentPassword, String newPassword, String refreshToken) {
        Account account = accounts.findById(accountId)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다."));
        if (demoAccounts.isShared(account.getLoginId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "체험 계정은 비밀번호를 바꿀 수 없습니다.");
        }
        Instant now = Instant.now();
        if (account.isBlocked(now)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "시도가 많습니다. 잠시 후 다시 시도해 주세요.");
        }
        boolean isTooLong = currentPassword.getBytes(StandardCharsets.UTF_8).length > PASSWORD_MAX_BYTES;
        if (isTooLong || !passwords.matches(currentPassword, account.getPasswordHash())) {
            account.failLogin(now, MAX_FAILED_ATTEMPTS, BLOCK_TIME);
            throw ApiException.invalidFields(Map.of("currentPassword", "현재 비밀번호가 올바르지 않습니다."));
        }
        String problem = PasswordPolicy.check(newPassword, currentPassword);
        if (problem != null) {
            throw ApiException.invalidFields(Map.of("newPassword", problem));
        }
        account.changePassword(passwords.encode(newPassword));
        if (refreshToken == null) {
            refreshTokens.deleteByAccountId(accountId);
        } else {
            refreshTokens.deleteByAccountIdAndTokenHashNot(accountId, hash(refreshToken));
        }
    }

    @Transactional
    public void logout(String refreshToken) {
        refreshTokens.deleteById(hash(refreshToken));
    }

    /** 차단, 잠금, 없는 아이디를 구분해 알려 주지 않는다 */
    private static ApiException loginFailure() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "아이디 또는 비밀번호가 올바르지 않습니다.");
    }

    public User toUser(Account account) {
        Roles.Role role = roles.find(account.getRoleId()).orElse(null);
        return new User(String.valueOf(account.getId()), account.getLoginId(), account.getName(),
                role == null ? null : new RoleName(role.id(), role.name()),
                role == null ? Map.of() : role.permissions());
    }

    private String accessToken(Account account) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .subject(String.valueOf(account.getId()))
                .issuedAt(now)
                .expiresAt(now.plus(ACCESS_TOKEN_LIFETIME))
                .build();
        return jwtEncoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
    }

    private static String hash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException error) {
            throw new IllegalStateException(error);
        }
    }
}
