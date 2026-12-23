package com.example.server.auth;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

/** 새 비밀번호 규칙의 경계값 */
class PasswordPolicyTests {

    @Test
    void acceptsBoundaries() {
        assertThat(PasswordPolicy.check("abcdefg1", "")).isNull();
        assertThat(PasswordPolicy.check("a1" + "x".repeat(70), "")).isNull();
    }

    @Test
    void refusesShortLongAndDigitsOnly() {
        assertThat(PasswordPolicy.check("abcde12", "")).isNotNull();
        // 한글은 한 글자가 3바이트라 72바이트를 쉽게 넘는다
        assertThat(PasswordPolicy.check("가".repeat(24) + "a1", "")).isNotNull();
        assertThat(PasswordPolicy.check("12345678", "")).isNotNull();
    }
}
