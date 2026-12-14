package com.example.server.item;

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
@RequestMapping("/item-categories")
public class CategoryController {

    private static final String PAGE_ID = "item-categories";

    private final CategoryService categories;
    private final Access access;

    public CategoryController(CategoryService categories, Access access) {
        this.categories = categories;
        this.access = access;
    }

    @GetMapping
    List<CategoryService.View> list() {
        access.requireAny(Action.READ, PAGE_ID, "items");
        return categories.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    CategoryService.View create(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        return categories.create(body);
    }

    @PutMapping("/{id}")
    CategoryService.View rename(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        return categories.rename(id, body);
    }

    @PutMapping("/{id}/move")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void move(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        categories.move(id, body);
    }

    @PutMapping("/{id}/active")
    CategoryService.View setActive(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        return categories.setActive(id, body);
    }
}
