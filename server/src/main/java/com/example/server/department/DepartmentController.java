package com.example.server.department;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import java.util.List;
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
@RequestMapping("/departments")
public class DepartmentController {

    record DepartmentRequest(String name, String parentId) {
    }

    private final DepartmentService departments;
    private final Access access;

    public DepartmentController(DepartmentService departments, Access access) {
        this.departments = departments;
        this.access = access;
    }

    @GetMapping
    List<DepartmentService.View> list() {
        access.requireAny(Action.READ, "departments", "employees");
        return departments.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    DepartmentService.View create(@RequestBody DepartmentRequest request) {
        access.require("departments", Action.CREATE);
        return departments.create(request.name(), request.parentId());
    }

    @PutMapping("/{id}")
    DepartmentService.View rename(@PathVariable String id, @RequestBody DepartmentRequest request) {
        access.require("departments", Action.UPDATE);
        return departments.rename(id, request.name());
    }
}
