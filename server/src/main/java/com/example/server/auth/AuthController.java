package com.example.server.auth;

import com.example.server.common.ApiException;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
public class AuthController {

    /** 감사 로그가 로그인 시도의 작업자를 읽는 요청 속성 */
    public static final String LOGIN_ID_ATTRIBUTE = "loginId";
    private static final String COOKIE = "refreshToken";

    record LoginRequest(String loginId, String password, Boolean rememberMe) {
    }

    record PasswordRequest(String currentPassword, String newPassword) {
    }

    record LoginResponse(String accessToken, AuthService.User user) {
    }

    private final AuthService auth;
    private final Access access;
    private final boolean isCookieSecure;

    public AuthController(AuthService auth, Access access, @Value("${app.cookie-secure}") boolean isCookieSecure) {
        this.auth = auth;
        this.access = access;
        this.isCookieSecure = isCookieSecure;
    }

    @PostMapping("/login")
    ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request, HttpServletRequest servletRequest) {
        if (request.loginId() == null || request.password() == null) {
            throw ApiException.badRequest("입력값을 확인해 주세요.");
        }
        boolean rememberMe = Boolean.TRUE.equals(request.rememberMe());
        String loginId = request.loginId().strip();
        servletRequest.setAttribute(LOGIN_ID_ATTRIBUTE, loginId);
        AuthService.Login login = auth.login(loginId, request.password(), rememberMe, servletRequest.getRemoteAddr());
        // 로그인 유지를 켜지 않으면 브라우저를 닫을 때 지워지는 쿠키로 준다
        Duration maxAge = rememberMe ? AuthService.REMEMBERED_LOGIN : Duration.ofSeconds(-1);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie(login.refreshToken(), maxAge))
                .body(new LoginResponse(login.accessToken(), login.user()));
    }

    @PostMapping("/refresh")
    Map<String, String> refresh(@CookieValue(name = COOKIE, required = false) String token) {
        if (token == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다.");
        }
        return Map.of("accessToken", auth.refresh(token));
    }

    @GetMapping("/me")
    AuthService.User me() {
        return auth.toUser(access.currentAccount());
    }

    @PostMapping("/password")
    ResponseEntity<Void> changePassword(@RequestBody PasswordRequest request,
            @CookieValue(name = COOKIE, required = false) String token) {
        if (request.currentPassword() == null || request.newPassword() == null) {
            throw ApiException.badRequest("입력값을 확인해 주세요.");
        }
        auth.changePassword(access.currentAccount().getId(), request.currentPassword(), request.newPassword(), token);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/logout")
    ResponseEntity<Void> logout(@CookieValue(name = COOKIE, required = false) String token) {
        if (token != null) {
            auth.logout(token);
        }
        return ResponseEntity.noContent().header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO)).build();
    }

    private String cookie(String value, Duration maxAge) {
        return ResponseCookie.from(COOKIE, value)
                .httpOnly(true)
                .secure(isCookieSecure)
                .sameSite("Strict")
                .path("/api/auth")
                .maxAge(maxAge)
                .build()
                .toString();
    }
}
