package com.example.server.inventory;

public record ReorderSuggestion(String itemId, String itemCode, String itemName, int safetyStock, int availableQuantity,
        int pendingQuantity, int suggestedQuantity) {
}
