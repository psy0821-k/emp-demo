package com.example.server.inventory;

import java.util.List;

public record WarehouseView(String id, String code, String name, boolean active, List<Location> locations) {

    public record Location(String id, String name, String condition, boolean active) {
    }
}
