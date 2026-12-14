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
@RequestMapping("/units")
public class UnitController {

    private static final String PAGE_ID = "units";

    private final UnitService units;
    private final Access access;

    public UnitController(UnitService units, Access access) {
        this.units = units;
        this.access = access;
    }

    @GetMapping
    List<UnitService.View> list() {
        access.requireAny(Action.READ, PAGE_ID, "items");
        return units.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    UnitService.View create(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        return units.create(body);
    }

    @PutMapping("/{id}/active")
    UnitService.View setActive(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        return units.setActive(id, body);
    }
}
