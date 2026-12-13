package com.example.server.department;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.employee.EmployeeRepository;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class DepartmentService {

    private static final int NAME_MAX = 50;

    public record View(String id, String parentId, String name, boolean active, long memberCount, String leader) {
    }

    private final DepartmentRepository departments;
    private final EmployeeRepository employees;

    public DepartmentService(DepartmentRepository departments, EmployeeRepository employees) {
        this.departments = departments;
        this.employees = employees;
    }

    /** 목록의 순서가 화면의 순서이므로 트리 순서로 펼친다 */
    @Transactional(readOnly = true)
    public List<View> list() {
        Map<Long, List<Department>> children = new HashMap<>();
        departments.findAll().stream()
                .sorted(Comparator.comparingInt(Department::getSortOrder).thenComparing(Department::getId))
                .forEach(item -> children.computeIfAbsent(item.getParentId(), key -> new ArrayList<>()).add(item));
        List<View> result = new ArrayList<>();
        append(null, children, result);
        return result;
    }

    private void append(Long parentId, Map<Long, List<Department>> children, List<View> result) {
        for (Department department : children.getOrDefault(parentId, List.of())) {
            result.add(toView(department));
            append(department.getId(), children, result);
        }
    }

    /** 부서와 그 아래 모든 부서의 id */
    @Transactional(readOnly = true)
    public Set<Long> subtreeIds(Long rootId) {
        List<Department> all = departments.findAll();
        Set<Long> found = new HashSet<>(Set.of(rootId));
        boolean isAdded = true;
        while (isAdded) {
            isAdded = false;
            for (Department department : all) {
                if (department.getParentId() != null && found.contains(department.getParentId())) {
                    isAdded |= found.add(department.getId());
                }
            }
        }
        return found;
    }

    public View create(String rawName, String rawParentId) {
        String name = validName(rawName);
        Long parentId = rawParentId == null ? null : Inputs.id(rawParentId)
                .flatMap(departments::findById)
                .filter(Department::isActive)
                .orElseThrow(() -> ApiException.badRequest("사용 중인 상위 부서를 선택해 주세요."))
                .getId();
        int sortOrder = departments.findAll().stream()
                .filter(item -> Objects.equals(item.getParentId(), parentId))
                .mapToInt(Department::getSortOrder)
                .max()
                .orElse(-1) + 1;
        return toView(departments.save(new Department(parentId, name, sortOrder)));
    }

    public View rename(String id, String rawName) {
        Department department = Inputs.id(id)
                .flatMap(departments::findById)
                .orElseThrow(() -> ApiException.notFound("부서를 찾을 수 없습니다."));
        department.rename(validName(rawName));
        return toView(department);
    }

    private static String validName(String rawName) {
        String name = Inputs.trim(rawName);
        if (name.isEmpty()) {
            throw ApiException.invalidFields(Map.of("name", "부서 이름을 입력해 주세요."));
        }
        if (name.length() > NAME_MAX) {
            throw ApiException.invalidFields(Map.of("name", "부서 이름은 " + NAME_MAX + "자 이하로 입력해 주세요."));
        }
        return name;
    }

    private View toView(Department department) {
        Long parentId = department.getParentId();
        return new View(String.valueOf(department.getId()), parentId == null ? null : String.valueOf(parentId),
                department.getName(), department.isActive(),
                employees.countByDepartmentIdAndStatus(department.getId(), "active"), null);
    }
}
