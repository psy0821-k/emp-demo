package com.example.server.inventory;

public record PurchaseOrderView(String id, String orderNumber, String supplierName, String itemId, String itemCode, String itemName,
        int quantity, int receivedQuantity, String orderedAt, String status) {
}
