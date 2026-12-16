package com.example.server.audit;

import com.example.server.auth.AccountRepository;
import com.example.server.auth.AuthController;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.security.Principal;
import java.util.Arrays;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * 처리한 요청을 지켜보며 감사 로그를 남긴다. 기능마다 코드를 넣지 않아도 된다(목 서버의 audit-observer와 같은 규칙).
 * 로그인 성공과 실패, 성공한 등록·수정·삭제만 남기고 조회는 남기지 않는다.
 */
@Configuration
class AuditRecorder implements WebMvcConfigurer, HandlerInterceptor {

    private static final String LOGIN_PATH = "/auth/login";
    /** 인증 경로 중 비밀번호 변경만 남긴다. 본문은 기록하지 않는다 */
    private static final String PASSWORD_PATH = "/auth/password";
    private static final String UNKNOWN = "알 수 없음";
    private static final int ACTOR_MAX_LENGTH = 50;
    private static final int TARGET_MAX_LENGTH = 255;

    private final AuditLogRepository logs;
    private final AccountRepository accounts;

    AuditRecorder(AuditLogRepository logs, AccountRepository accounts) {
        this.logs = logs;
        this.accounts = accounts;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(this);
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception error) {
        String path = request.getRequestURI().substring(request.getContextPath().length());
        String action = classify(request.getMethod(), path, error == null && response.getStatus() / 100 == 2);
        if (action == null) {
            return;
        }
        logs.save(new AuditLog(cut(actor(request), ACTOR_MAX_LENGTH), action, cut(path, TARGET_MAX_LENGTH)));
    }

    private static String classify(String method, String path, boolean isSuccess) {
        if (path.equals(LOGIN_PATH)) {
            return method.equals("POST") ? (isSuccess ? "login" : "loginFail") : null;
        }
        if (!isSuccess || (path.startsWith("/auth/") && !path.equals(PASSWORD_PATH))) {
            return null;
        }
        return switch (method) {
            case "DELETE" -> "delete";
            case "PUT", "PATCH" -> "update";
            // `/assets`처럼 목록에 보내면 등록, `/assets/1/dispose`처럼 특정 대상에 보내면 수정이다
            case "POST" -> Arrays.stream(path.split("/")).filter(part -> !part.isEmpty()).count() == 1 ? "create" : "update";
            default -> null;
        };
    }

    private String actor(HttpServletRequest request) {
        if (request.getAttribute(AuthController.LOGIN_ID_ATTRIBUTE) instanceof String loginId) {
            return loginId;
        }
        Principal principal = request.getUserPrincipal();
        return principal == null ? UNKNOWN
                : accounts.findById(Long.valueOf(principal.getName())).map(account -> account.getName()).orElse(UNKNOWN);
    }

    private static String cut(String value, int max) {
        return value.length() <= max ? value : value.substring(0, max);
    }
}
