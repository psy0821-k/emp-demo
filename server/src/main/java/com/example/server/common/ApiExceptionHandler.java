package com.example.server.common;

import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler(ApiException.class)
    ResponseEntity<Map<String, Object>> handle(ApiException error) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("message", error.getMessage());
        if (!error.fieldErrors().isEmpty()) {
            body.put("fieldErrors", error.fieldErrors());
        }
        return ResponseEntity.status(error.status()).body(body);
    }

    /** 동시에 같은 값을 저장해 DB 제약에 걸린 경우 */
    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<Map<String, Object>> handleConstraint() {
        return handle(ApiException.conflict("다른 요청과 겹쳤습니다. 새로고침한 뒤 다시 시도해 주세요."));
    }

    @ExceptionHandler(NoResourceFoundException.class)
    ResponseEntity<Map<String, Object>> handleNoResource() {
        return handle(ApiException.notFound("찾을 수 없습니다."));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<Map<String, Object>> handleUnreadable() {
        return handle(ApiException.badRequest("입력값을 확인해 주세요."));
    }
}
