package com.example.server.common;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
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

    /** 범위 안의 정수만 읽는다 */
    public static Optional<Integer> integer(Object value, int min, int max) {
        if (value instanceof Number number) {
            double parsed = number.doubleValue();
            if (parsed == Math.floor(parsed) && parsed >= min && parsed <= max) {
                return Optional.of(number.intValue());
            }
        }
        return Optional.empty();
    }

    /** 긴 글은 앞의 max 글자만 남긴다 */
    public static String limit(String value, int max) {
        return length(value) <= max ? value : value.substring(0, value.offsetByCodePoints(0, max));
    }

    /** 큰 금액처럼 int를 넘는 정수 */
    public static Optional<Long> whole(Object value, long min, long max) {
        if (value instanceof Number number) {
            double parsed = number.doubleValue();
            if (parsed == Math.floor(parsed) && parsed >= min && parsed <= max) {
                return Optional.of(number.longValue());
            }
        }
        return Optional.empty();
    }

    /** 실제 달력에 있는 YYYY-MM-DD만 읽는다 */
    public static Optional<LocalDate> date(String value) {
        if (value == null || !value.matches("\\d{4}-\\d{2}-\\d{2}")) {
            return Optional.empty();
        }
        try {
            return Optional.of(LocalDate.parse(value));
        } catch (DateTimeParseException error) {
            return Optional.empty();
        }
    }

    /** JSON 객체만 읽는다 */
    @SuppressWarnings("unchecked")
    public static Optional<Map<String, Object>> object(Object value) {
        return value instanceof Map<?, ?> map ? Optional.of((Map<String, Object>) map) : Optional.empty();
    }

    /** 서버가 정한 id 형식(양의 정수)만 읽는다 */
    public static Optional<Long> id(String value) {
        return value != null && value.matches("[1-9]\\d{0,17}") ? Optional.of(Long.parseLong(value)) : Optional.empty();
    }
}
