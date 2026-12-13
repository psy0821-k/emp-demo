package com.example.server.common;

import java.util.Optional;

/** 요청 값을 읽는 공통 도구 */
public final class Inputs {

    private Inputs() {
    }

    public static String trim(String value) {
        return value == null ? "" : value.strip();
    }

    /** 서버가 정한 id 형식(양의 정수)만 읽는다 */
    public static Optional<Long> id(String value) {
        return value != null && value.matches("[1-9]\\d{0,17}") ? Optional.of(Long.parseLong(value)) : Optional.empty();
    }
}
