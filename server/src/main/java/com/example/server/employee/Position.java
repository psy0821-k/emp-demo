package com.example.server.employee;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

/** 직급, 직책. 지금은 조회만 한다 */
@Entity
public class Position {

    @Id
    private Long id;
    private String kind;
    private String name;
    private boolean active;
    private int sortOrder;

    protected Position() {
    }

    public Long getId() {
        return id;
    }

    public String getKind() {
        return kind;
    }

    public String getName() {
        return name;
    }

    public boolean isActive() {
        return active;
    }
}
