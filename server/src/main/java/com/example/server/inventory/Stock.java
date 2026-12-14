package com.example.server.inventory;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.LocalDate;

/** 재고 한 줄: 품목 × 제조번호 × 보관 위치 */
@Entity
public class Stock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long itemId;
    private String lotNumber;
    private LocalDate expiryDate;
    private Long locationId;
    private int quantity;

    protected Stock() {
    }

    Stock(Long itemId, String lotNumber, LocalDate expiryDate, Long locationId, int quantity) {
        this.itemId = itemId;
        this.lotNumber = lotNumber;
        this.expiryDate = expiryDate;
        this.locationId = locationId;
        this.quantity = quantity;
    }

    Long getId() {
        return id;
    }

    Long getItemId() {
        return itemId;
    }

    String getLotNumber() {
        return lotNumber;
    }

    LocalDate getExpiryDate() {
        return expiryDate;
    }

    Long getLocationId() {
        return locationId;
    }

    int getQuantity() {
        return quantity;
    }

    void changeQuantity(int quantity) {
        this.quantity = quantity;
    }
}
