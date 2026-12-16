package com.example.server.auth;

import java.nio.charset.StandardCharsets;

/** 새 비밀번호 규칙. 로그인은 예전 비밀번호도 받아야 하므로 바꿀 때만 검사한다 */
final class PasswordPolicy {

    static final int MIN_LENGTH = 8;
    /** BCrypt가 받는 비밀번호의 최대 바이트 수 */
    static final int MAX_BYTES = 72;

    private PasswordPolicy() {
    }

    /** 규칙에 어긋나면 화면에 보일 문구를, 맞으면 null을 돌려준다 */
    static String check(String password, String currentPassword) {
        if (password.length() < MIN_LENGTH) {
            return "비밀번호는 " + MIN_LENGTH + "자 이상이어야 합니다.";
        }
        if (password.getBytes(StandardCharsets.UTF_8).length > MAX_BYTES) {
            return "비밀번호가 너무 깁니다.";
        }
        if (password.chars().noneMatch(Character::isLetter) || password.chars().noneMatch(Character::isDigit)) {
            return "영문과 숫자를 함께 넣어 주세요.";
        }
        if (password.equals(currentPassword)) {
            return "현재 비밀번호와 다른 비밀번호를 입력해 주세요.";
        }
        return null;
    }
}
