package com.example.server.employee;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ApiException;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class PositionController {

    record View(String id, String kind, String name, boolean active) {
    }

    private final PositionRepository positions;
    private final Access access;

    public PositionController(PositionRepository positions, Access access) {
        this.positions = positions;
        this.access = access;
    }

    @GetMapping("/positions")
    List<View> list(@RequestParam(defaultValue = "") String kind) {
        access.requireAny(Action.READ, "departments", "employees");
        if (!List.of("", "rank", "duty").contains(kind)) {
            throw ApiException.badRequest("종류를 확인해 주세요.");
        }
        return positions.findAllByOrderBySortOrder().stream()
                .filter(item -> kind.isEmpty() || item.getKind().equals(kind))
                .map(item -> new View(String.valueOf(item.getId()), item.getKind(), item.getName(), item.isActive()))
                .toList();
    }
}
