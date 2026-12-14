package com.example.server.inventory;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

/** 품목별 안전재고 */
@Entity
public class SafetyStock {

    @Id
    private Long itemId;
    private int quantity;

    protected SafetyStock() {
    }

    SafetyStock(Long itemId, int quantity) {
        this.itemId = itemId;
        this.quantity = quantity;
    }

    Long getItemId() {
        return itemId;
    }

    int getQuantity() {
        return quantity;
    }
}
