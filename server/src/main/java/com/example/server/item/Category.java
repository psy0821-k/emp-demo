package com.example.server.item;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "item_category")
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long parentId;
    private String name;
    private boolean active = true;
    /** 같은 상위 분류 안에서의 순서 */
    private int sortOrder;

    protected Category() {
    }

    Category(Long parentId, String name, int sortOrder) {
        this.parentId = parentId;
        this.name = name;
        this.sortOrder = sortOrder;
    }

    Long getId() {
        return id;
    }

    Long getParentId() {
        return parentId;
    }

    String getName() {
        return name;
    }

    boolean isActive() {
        return active;
    }

    int getSortOrder() {
        return sortOrder;
    }

    void rename(String name) {
        this.name = name;
    }

    void place(Long parentId, int sortOrder) {
        this.parentId = parentId;
        this.sortOrder = sortOrder;
    }

    void changeActive(boolean active) {
        this.active = active;
    }
}
