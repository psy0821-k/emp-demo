package com.example.server.inventory;

public record MovementView(String id, String type, String itemCode, String itemName, String lotNumber, int quantity,
        String occurredAt, String actor, String reason, String partnerName) {
}
