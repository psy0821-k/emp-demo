package com.example.server.auth;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String loginId;
    private String name;
    private String passwordHash;
    private String roleId;
    private boolean locked;

    protected Account() {
    }

    public Account(String loginId, String name, String passwordHash, String roleId) {
        this.loginId = loginId;
        this.name = name;
        this.passwordHash = passwordHash;
        this.roleId = roleId;
    }

    public Long getId() {
        return id;
    }

    public String getLoginId() {
        return loginId;
    }

    public String getName() {
        return name;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public String getRoleId() {
        return roleId;
    }

    public boolean isLocked() {
        return locked;
    }
}
