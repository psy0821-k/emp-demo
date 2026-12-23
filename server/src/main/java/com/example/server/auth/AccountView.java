package com.example.server.auth;

public record AccountView(String id, String loginId, String name, String email, AuthService.RoleName role, boolean locked,
        String lastLoginAt,
        String employeeId) {
}
