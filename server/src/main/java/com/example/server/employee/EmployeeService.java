package com.example.server.employee;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.department.Department;
import com.example.server.department.DepartmentRepository;
import com.example.server.department.DepartmentService;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class EmployeeService {

    private static final int MAX_PAGE_SIZE = 100;

    public record View(String id, String employeeNo, String status, String name, String departmentId, String departmentName,
            String position, String positionId, String joinedAt, String email, String phone, String leftAt,
            String leaveReason, String photoUrl) {
    }

    public record PageView(List<View> items, long totalCount) {
    }

    private final EmployeeRepository employees;
    private final EmployeeValidator validator;
    private final DepartmentRepository departments;
    private final DepartmentService departmentService;

    EmployeeService(EmployeeRepository employees, EmployeeValidator validator, DepartmentRepository departments,
            DepartmentService departmentService) {
        this.employees = employees;
        this.validator = validator;
        this.departments = departments;
        this.departmentService = departmentService;
    }

    @Transactional(readOnly = true)
    public PageView list(String keyword, String status, String departmentId, boolean includeChildren, int page, int size) {
        if (page < 1 || size < 1 || size > MAX_PAGE_SIZE) {
            throw ApiException.badRequest("page와 size를 확인해 주세요.");
        }
        if (!List.of("", "active", "left", "all").contains(status)) {
            throw ApiException.badRequest("재직 상태 값이 올바르지 않습니다.");
        }
        Set<Long> departmentIds = Set.of(0L);
        if (!departmentId.isEmpty()) {
            long id = Inputs.id(departmentId).orElseThrow(() -> ApiException.badRequest("부서 id 형식이 올바르지 않습니다."));
            departmentIds = includeChildren ? departmentService.subtreeIds(id) : Set.of(id);
        }
        String escaped = keyword.strip().toLowerCase(Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_");
        Page<Employee> found = employees.search(status.isEmpty() ? "active" : status, departmentId.isEmpty(), departmentIds,
                "%" + escaped + "%", PageRequest.of(page - 1, size));
        return new PageView(found.map(this::toView).getContent(), found.getTotalElements());
    }

    @Transactional(readOnly = true)
    public View get(String id) {
        return toView(find(id));
    }

    View create(EmployeeRequest request) {
        Employee employee = employees.save(Employee.hire(validator.validate(request)));
        employee.assignEmployeeNo();
        return toView(employee);
    }

    View update(String id, EmployeeRequest request) {
        Employee employee = find(id);
        if (employee.hasLeft()) {
            throw new ApiException(HttpStatus.CONFLICT, "퇴사한 직원은 수정할 수 없습니다.");
        }
        employee.apply(validator.validate(request));
        return toView(employee);
    }

    private Employee find(String id) {
        return Inputs.id(id)
                .flatMap(employees::findById)
                .orElseThrow(() -> ApiException.notFound("직원을 찾을 수 없습니다."));
    }

    private View toView(Employee employee) {
        String departmentName = departments.findById(employee.getDepartmentId()).map(Department::getName).orElse("");
        return new View(String.valueOf(employee.getId()), employee.getEmployeeNo(), employee.getStatus(), employee.getName(),
                String.valueOf(employee.getDepartmentId()), departmentName, employee.getPosition(),
                employee.getPositionId() == null ? "" : String.valueOf(employee.getPositionId()),
                employee.getJoinedAt().toString(), employee.getEmail(), employee.getPhone(),
                employee.getLeftAt() == null ? null : employee.getLeftAt().toString(), employee.getLeaveReason(), null);
    }
}
