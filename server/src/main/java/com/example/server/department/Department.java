package com.example.server.department;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Department {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long parentId;
    private String name;
    private boolean active = true;
    /** 같은 상위 부서 안에서의 순서 */
    private int sortOrder;

    protected Department() {
    }

    Department(Long parentId, String name, int sortOrder) {
        this.parentId = parentId;
        this.name = name;
        this.sortOrder = sortOrder;
    }

    public Long getId() {
        return id;
    }

    public Long getParentId() {
        return parentId;
    }

    public String getName() {
        return name;
    }

    public boolean isActive() {
        return active;
    }

    int getSortOrder() {
        return sortOrder;
    }

    void rename(String name) {
        this.name = name;
    }
}
