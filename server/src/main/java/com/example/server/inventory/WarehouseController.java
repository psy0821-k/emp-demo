package com.example.server.inventory;

import static com.example.server.inventory.InventoryPages.*;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/warehouses")
public class WarehouseController {

    private final WarehouseService warehouses;
    private final Access access;

    WarehouseController(WarehouseService warehouses, Access access) {
        this.warehouses = warehouses;
        this.access = access;
    }

    @GetMapping
    List<WarehouseView> list() {
        // 창고는 현재고, 입고, 이동 화면의 선택지로도 쓴다
        access.requireAny(Action.READ, WAREHOUSES, STOCKS, RECEIVE, TRANSFER);
        return warehouses.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    WarehouseView create(@RequestBody Map<String, Object> body) {
        access.require(WAREHOUSES, Action.CREATE);
        return warehouses.create(body);
    }

    @PutMapping("/{id}/active")
    WarehouseView setActive(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(WAREHOUSES, Action.UPDATE);
        return warehouses.setActive(id, body);
    }

    @PostMapping("/{id}/locations")
    @ResponseStatus(HttpStatus.CREATED)
    WarehouseView addLocation(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(WAREHOUSES, Action.UPDATE);
        return warehouses.addLocation(id, body);
    }
}
