package com.example.server.common;

import java.util.Map;
import java.util.Optional;

/** 요청 값을 읽는 공통 도구 */
public final class Inputs {

    private Inputs() {
    }

    public static String trim(String value) {
        return value == null ? "" : value.strip();
    }

    /** 문자열이 아니면 빈 글자다 */
    public static String text(Map<String, Object> body, String key) {
        return body.get(key) instanceof String value ? value.strip() : "";
    }

    /** 글자 수. 이모지도 한 글자로 센다 */
    public static int length(String value) {
        return value.codePointCount(0, value.length());
    }

    /** 사용 여부 변경 요청의 `active` */
    public static boolean active(Map<String, Object> body) {
        if (body.get("active") instanceof Boolean value) {
            return value;
        }
        throw ApiException.badRequest("active 값을 확인해 주세요.");
    }

    /** 서버가 정한 id 형식(양의 정수)만 읽는다 */
    public static Optional<Long> id(String value) {
        return value != null && value.matches("[1-9]\\d{0,17}") ? Optional.of(Long.parseLong(value)) : Optional.empty();
    }
}
