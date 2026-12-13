package com.example.server.employee;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.department.Department;
import com.example.server.department.DepartmentRepository;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;

/** 화면과 같은 규칙을 서버에서 다시 검사한다 */
@Component
class EmployeeValidator {

    private static final int NAME_MAX = 30;
    private static final int POSITION_MAX = 30;
    private static final int EMAIL_MAX = 100;
    private static final int PHONE_MAX = 20;
    private static final Pattern EMAIL = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Pattern PHONE = Pattern.compile("^[0-9+\\-() ]*$");
    private static final Pattern DATE = Pattern.compile("^\\d{4}-\\d{2}-\\d{2}$");

    private final DepartmentRepository departments;
    private final PositionRepository positions;

    EmployeeValidator(DepartmentRepository departments, PositionRepository positions) {
        this.departments = departments;
        this.positions = positions;
    }

    EmployeeInput validate(EmployeeRequest request) {
        Map<String, String> errors = new LinkedHashMap<>();
        String name = Inputs.trim(request.name());
        String departmentId = Inputs.trim(request.departmentId());
        String chosenPosition = Inputs.trim(request.positionId());
        String position = Inputs.trim(request.position());
        String email = Inputs.trim(request.email());
        String phone = Inputs.trim(request.phone());

        if (name.isEmpty()) {
            errors.put("name", "이름을 입력해 주세요.");
        } else if (name.length() > NAME_MAX) {
            errors.put("name", "이름은 " + NAME_MAX + "자 이하로 입력해 주세요.");
        }

        Department department = Inputs.id(departmentId)
                .flatMap(departments::findById)
                .filter(Department::isActive)
                .orElse(null);
        if (departmentId.isEmpty()) {
            errors.put("departmentId", "소속 부서를 선택해 주세요.");
        } else if (department == null) {
            errors.put("departmentId", "사용 중인 부서를 선택해 주세요.");
        }

        // 직급은 목록에서 고른 id가 있으면 그 이름을 쓰고, 없으면 직접 입력한 글을 쓴다
        Long positionId = null;
        if (!chosenPosition.isEmpty()) {
            Position rank = Inputs.id(chosenPosition)
                    .flatMap(positions::findById)
                    .filter(item -> item.isActive() && "rank".equals(item.getKind()))
                    .orElse(null);
            if (rank == null) {
                errors.put("positionId", "사용 중인 직급을 선택해 주세요.");
            } else {
                position = rank.getName();
                positionId = rank.getId();
            }
        } else if (position.length() > POSITION_MAX) {
            errors.put("position", "직급은 " + POSITION_MAX + "자 이하로 입력해 주세요.");
        }

        LocalDate joinedAt = joinedAt(Inputs.trim(request.joinedAt()), errors);

        if (email.length() > EMAIL_MAX) {
            errors.put("email", "이메일은 " + EMAIL_MAX + "자 이하로 입력해 주세요.");
        } else if (!email.isEmpty() && !EMAIL.matcher(email).matches()) {
            errors.put("email", "이메일 형식이 올바르지 않습니다.");
        }
        if (phone.length() > PHONE_MAX) {
            errors.put("phone", "전화번호는 " + PHONE_MAX + "자 이하로 입력해 주세요.");
        } else if (!PHONE.matcher(phone).matches()) {
            errors.put("phone", "전화번호 형식이 올바르지 않습니다.");
        }

        if (!errors.isEmpty()) {
            throw ApiException.invalidFields(errors);
        }
        return new EmployeeInput(name, department.getId(), position, positionId, joinedAt, email, phone);
    }

    private static LocalDate joinedAt(String value, Map<String, String> errors) {
        if (value.isEmpty()) {
            errors.put("joinedAt", "입사일을 입력해 주세요.");
            return null;
        }
        if (DATE.matcher(value).matches()) {
            try {
                return LocalDate.parse(value);
            } catch (DateTimeParseException error) {
                // 2026-02-30처럼 없는 날짜는 아래에서 형식 오류로 답한다
            }
        }
        errors.put("joinedAt", "입사일 형식이 올바르지 않습니다.");
        return null;
    }
}
