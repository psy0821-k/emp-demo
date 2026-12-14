package com.example.server.common;

import java.util.Map;
import org.springframework.http.HttpStatus;

/** 화면에 돌려줄 상태 코드와 문구. 응답 모양은 { message, fieldErrors? }이다 */
public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final transient Map<String, String> fieldErrors;

    public ApiException(HttpStatus status, String message) {
        this(status, message, Map.of());
    }

    private ApiException(HttpStatus status, String message, Map<String, String> fieldErrors) {
        super(message);
        this.status = status;
        this.fieldErrors = fieldErrors;
    }

    public static ApiException badRequest(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, message);
    }

    public static ApiException invalidFields(Map<String, String> fieldErrors) {
        return new ApiException(HttpStatus.BAD_REQUEST, "입력값을 확인해 주세요.", fieldErrors);
    }

    public static ApiException conflict(String message) {
        return new ApiException(HttpStatus.CONFLICT, message);
    }

    /** 다른 값과 겹칠 때. 화면이 입력칸 옆에 보일 문구를 함께 준다 */
    public static ApiException conflict(String message, Map<String, String> fieldErrors) {
        return new ApiException(HttpStatus.CONFLICT, message, fieldErrors);
    }

    public static ApiException notFound(String message) {
        return new ApiException(HttpStatus.NOT_FOUND, message);
    }

    public HttpStatus status() {
        return status;
    }

    public Map<String, String> fieldErrors() {
        return fieldErrors;
    }
}
