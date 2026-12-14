package com.example.server.inventory;

import static com.example.server.inventory.InventoryPages.*;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ListQuery;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PlanningController {

    private final PlanningService planning;
    private final Access access;

    PlanningController(PlanningService planning, Access access) {
        this.planning = planning;
        this.access = access;
    }

    @PutMapping("/safety-stocks/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void setSafetyStock(@PathVariable String itemId, @RequestBody Map<String, Object> body) {
        access.require(SAFETY, Action.UPDATE);
        planning.setSafetyStock(itemId, body);
    }

    @GetMapping("/reorder-suggestions")
    ListQuery.Page<ReorderSuggestion> suggestions() {
        access.require(REORDER, Action.READ);
        return planning.suggestions();
    }

    @GetMapping("/purchase-orders")
    ListQuery.Page<PurchaseOrderView> orders() {
        // 입고 등록과 발주 제안 화면도 발주 목록을 본다
        access.requireAny(Action.READ, ORDERS, RECEIVE, REORDER);
        return planning.orders();
    }

    @PostMapping("/purchase-orders")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void createOrder(@RequestBody Map<String, Object> body) {
        access.require(ORDERS, Action.CREATE);
        planning.createOrder(body);
    }

    @PostMapping("/purchase-orders/{id}/cancel")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void cancelOrder(@PathVariable String id) {
        access.require(ORDERS, Action.UPDATE);
        planning.cancelOrder(id);
    }
}
