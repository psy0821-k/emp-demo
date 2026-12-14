package com.example.server.inventory;

/** `itemQuantity`는 그 품목의 전체 재고(안전재고와 비교하는 값)다 */
public record StockView(String id, String itemId, String itemCode, String itemName, String lotNumber, String expiryDate,
        String warehouseId, String warehouseName, String locationName, int quantity, int itemQuantity, Integer safetyStock) {
}
