package com.example.server.certificate;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.department.Department;
import com.example.server.department.DepartmentRepository;
import com.example.server.employee.Employee;
import com.example.server.employee.EmployeeRepository;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** 증명서. 신청하면 바로 발급하며 발급 번호와 내용은 서버가 정한다 */
@RestController
@RequestMapping("/certificates")
@Transactional
public class CertificateController {

    private static final String PAGE_ID = "certificates";

    record Target(String id, String name, boolean isActive) {
    }

    record Certificate(String id, String number, String type, String employeeId, String employeeName, String departmentName,
            String position, String joinedAt, String leftAt, String purpose, String issuedAt, String companyName) {
    }

    record Certificates(List<Certificate> items, long totalCount) {
    }

    private final JdbcClient jdbc;
    private final EmployeeRepository employees;
    private final DepartmentRepository departments;
    private final Access access;
    private final String companyName;

    CertificateController(JdbcClient jdbc, EmployeeRepository employees, DepartmentRepository departments, Access access,
            @Value("${app.company-name}") String companyName) {
        this.jdbc = jdbc;
        this.employees = employees;
        this.departments = departments;
        this.access = access;
        this.companyName = companyName;
    }

    @GetMapping("/employees")
    List<Target> targets() {
        access.require(PAGE_ID, Action.READ);
        return employees.findAll(Sort.by("id")).stream()
                .map(employee -> new Target(String.valueOf(employee.getId()), employee.getName(),
                        employee.getStatus().equals("active")))
                .toList();
    }

    @GetMapping
    Certificates list() {
        access.require(PAGE_ID, Action.READ);
        List<Certificate> items = jdbc.sql("select * from certificate order by id desc").query(CertificateController::read).list();
        return new Certificates(items, items.size());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Certificate issue(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        String type = Inputs.text(body, "type");
        String purpose = Inputs.limit(Inputs.text(body, "purpose"), 100);
        if (!type.equals("employment") && !type.equals("career")) {
            throw ApiException.badRequest("증명서 종류를 골라 주세요.");
        }
        if (purpose.isEmpty()) {
            throw ApiException.badRequest("용도를 입력해 주세요.");
        }
        Employee employee = Inputs.id(Inputs.text(body, "employeeId"))
                .flatMap(employees::findById)
                .orElseThrow(() -> ApiException.notFound("직원을 찾을 수 없습니다."));
        boolean isActive = employee.getStatus().equals("active");
        if (type.equals("employment") && !isActive) {
            throw ApiException.conflict("퇴사한 직원은 경력증명서를 발급해 주세요.");
        }
        // 같은 해의 번호가 겹치지 않게 발급은 하나씩 처리한다
        jdbc.sql("select 1 from (select pg_advisory_xact_lock(3)) as locked").query(Integer.class).single();
        LocalDate today = LocalDate.now();
        long sequence = jdbc.sql("select count(*) from certificate where issued_at >= ?")
                .param(today.withDayOfYear(1))
                .query(Long.class)
                .single() + 1;
        String departmentName = departments.findById(employee.getDepartmentId()).map(Department::getName).orElse("");
        return jdbc.sql("insert into certificate (cert_number, cert_type, employee_id, employee_name, department_name, position, "
                        + "joined_at, left_at, purpose, issued_at, company_name) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) "
                        + "returning *")
                .params("CERT-%d-%04d".formatted(today.getYear(), sequence), type, employee.getId(), employee.getName(),
                        departmentName, employee.getPosition(), employee.getJoinedAt(), isActive ? null : employee.getLeftAt(),
                        purpose, today, companyName)
                .query(CertificateController::read)
                .single();
    }

    private static Certificate read(ResultSet row, int index) throws SQLException {
        return new Certificate(row.getString("id"), row.getString("cert_number"), row.getString("cert_type"),
                row.getString("employee_id"), row.getString("employee_name"), row.getString("department_name"),
                row.getString("position"), row.getString("joined_at"), row.getString("left_at"), row.getString("purpose"),
                row.getString("issued_at"), row.getString("company_name"));
    }
}
