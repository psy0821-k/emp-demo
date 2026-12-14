package com.example.server.item;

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
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/items")
public class ItemController {

    private static final String PAGE_ID = "items";
    /** 품목을 선택지로 보여 주는 화면들. 그 화면의 조회 권한만 있어도 목록을 읽는다 */
    private static final String[] LIST_PAGE_IDS = {PAGE_ID, "inventory-stocks", "inventory-movements", "inventory-receive",
            "inventory-release", "inventory-transfer", "inventory-count", "inventory-safety", "inventory-orders"};

    private final ItemService items;
    private final Access access;

    public ItemController(ItemService items, Access access) {
        this.items = items;
        this.access = access;
    }

    @GetMapping
    ListQuery.Page<ItemView> list(@RequestParam Map<String, String> params) {
        access.requireAny(Action.READ, LIST_PAGE_IDS);
        return items.list(params);
    }

    @GetMapping("/{id}")
    ItemView get(@PathVariable String id) {
        access.require(PAGE_ID, Action.READ);
        return items.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    ItemView create(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        return items.create(body);
    }

    @PutMapping("/{id}")
    ItemView update(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        return items.update(id, body);
    }

    @PutMapping("/{id}/active")
    ItemView setActive(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        return items.setActive(id, body);
    }
}
