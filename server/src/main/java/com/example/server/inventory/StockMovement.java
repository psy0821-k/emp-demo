package com.example.server.inventory;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.LocalDateTime;

/** 입출고 이력 한 줄. 지우거나 고치지 않는다 */
@Entity
public class StockMovement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String type;
    private Long itemId;
    private String lotNumber;
    private int quantity;
    private LocalDateTime occurredAt;
    private String actor;
    private String reason;
    private String partnerName;

    protected StockMovement() {
    }

    StockMovement(String type, Stock stock, int quantity, String actor, String reason, String partnerName) {
        this.type = type;
        this.itemId = stock.getItemId();
        this.lotNumber = stock.getLotNumber();
        this.quantity = quantity;
        this.occurredAt = LocalDateTime.now();
        this.actor = actor;
        this.reason = reason;
        this.partnerName = partnerName;
    }

    Long getId() {
        return id;
    }

    String getType() {
        return type;
    }

    Long getItemId() {
        return itemId;
    }

    String getLotNumber() {
        return lotNumber;
    }

    int getQuantity() {
        return quantity;
    }

    LocalDateTime getOccurredAt() {
        return occurredAt;
    }

    String getActor() {
        return actor;
    }

    String getReason() {
        return reason;
    }

    String getPartnerName() {
        return partnerName;
    }
}
