package com.example.server.employee;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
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
@RequestMapping("/employees")
public class EmployeeController {

    private static final String PAGE_ID = "employees";

    private final EmployeeService employees;
    private final Access access;

    public EmployeeController(EmployeeService employees, Access access) {
        this.employees = employees;
        this.access = access;
    }

    @GetMapping
    EmployeeService.PageView list(@RequestParam(defaultValue = "") String q, @RequestParam(defaultValue = "") String status,
            @RequestParam(defaultValue = "") String departmentId, @RequestParam(defaultValue = "false") String includeChildren,
            @RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "10") int size) {
        access.require(PAGE_ID, Action.READ);
        return employees.list(q, status, departmentId, "true".equals(includeChildren), page, size);
    }

    @GetMapping("/{id}")
    EmployeeService.View get(@PathVariable String id) {
        access.require(PAGE_ID, Action.READ);
        return employees.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    EmployeeService.View create(@RequestBody EmployeeRequest request) {
        access.require(PAGE_ID, Action.CREATE);
        return employees.create(request);
    }

    @PutMapping("/{id}")
    EmployeeService.View update(@PathVariable String id, @RequestBody EmployeeRequest request) {
        access.require(PAGE_ID, Action.UPDATE);
        return employees.update(id, request);
    }
}
