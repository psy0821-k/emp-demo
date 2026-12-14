package com.example.server.inventory;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/** 창고 안의 보관 위치 */
@Entity
public class StorageLocation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long warehouseId;
    private String name;
    @Column(name = "condition_type")
    private String condition;
    private boolean active = true;

    protected StorageLocation() {
    }

    StorageLocation(Long warehouseId, String name, String condition) {
        this.warehouseId = warehouseId;
        this.name = name;
        this.condition = condition;
    }

    Long getId() {
        return id;
    }

    Long getWarehouseId() {
        return warehouseId;
    }

    String getName() {
        return name;
    }

    String getCondition() {
        return condition;
    }

    boolean isActive() {
        return active;
    }
}
