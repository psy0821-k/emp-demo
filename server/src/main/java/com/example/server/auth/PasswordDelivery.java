package com.example.server.auth;

/** 임시 비밀번호를 계정 주인에게 전달한다. 메일 서버를 붙이면 이 구현을 바꾼다 */
public interface PasswordDelivery {

    void deliver(String loginId, String email, String temporaryPassword);
}
