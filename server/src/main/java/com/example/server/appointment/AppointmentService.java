package com.example.server.appointment;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import com.example.server.department.Department;
import com.example.server.department.DepartmentRepository;
import com.example.server.employee.Employee;
import com.example.server.employee.EmployeeRepository;
import com.example.server.employee.Position;
import com.example.server.employee.PositionRepository;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AppointmentService {

    private static final int MAX_EMPLOYEES = 100;

    record Named(String id, String name) {
    }

    record Person(String id, String name, String departmentName, String position) {
    }

    record Options(List<Person> employees, List<Named> departments, List<Named> positions) {
    }

    record Placement(String departmentName, String position) {
    }

    record Appointment(String id, String employeeId, String employeeName, String date, String departmentId, String positionId,
            String reason, String status, Placement before, Placement after) {
    }

    private final JdbcClient jdbc;
    private final EmployeeRepository employees;
    private final DepartmentRepository departments;
    private final PositionRepository positions;

    AppointmentService(JdbcClient jdbc, EmployeeRepository employees, DepartmentRepository departments,
            PositionRepository positions) {
        this.jdbc = jdbc;
        this.employees = employees;
        this.departments = departments;
        this.positions = positions;
    }

    /** 발령일이 된 예정 발령을 날짜 순서로 반영한다. 그사이 퇴사한 직원의 예정 발령은 지운다 */
    @EventListener(ApplicationReadyEvent.class)
    @Scheduled(cron = "0 0 0 * * *")
    public void applyDue() {
        lock();
        List<Appointment> due = jdbc
                .sql("select * from appointment where status = 'scheduled' and appoint_date <= ? order by appoint_date, id")
                .param(LocalDate.now())
                .query(AppointmentService::read)
                .list();
        for (Appointment item : due) {
            Employee employee = employees.findById(Long.valueOf(item.employeeId())).filter(AppointmentService::isActive).orElse(null);
            if (employee == null) {
                jdbc.sql("delete from appointment where id = ?").param(Long.valueOf(item.id())).update();
                continue;
            }
            Placement before = new Placement(departmentName(employee.getDepartmentId()), employee.getPosition());
            employee.move(Inputs.id(item.departmentId()).orElse(null),
                    Inputs.id(item.positionId()).flatMap(positions::findById).orElse(null));
            jdbc.sql("update appointment set status = 'applied', before_department = ?, before_position = ?, "
                            + "after_department = ?, after_position = ? where id = ?")
                    .params(before.departmentName(), before.position(), departmentName(employee.getDepartmentId()),
                            employee.getPosition(), Long.valueOf(item.id()))
                    .update();
        }
    }

    Options options() {
        applyDue();
        Map<Long, String> names = departments.findAll().stream()
                .collect(Collectors.toMap(Department::getId, Department::getName));
        return new Options(
                employees.findAll(Sort.by("id")).stream()
                        .filter(AppointmentService::isActive)
                        .map(employee -> new Person(String.valueOf(employee.getId()), employee.getName(),
                                names.getOrDefault(employee.getDepartmentId(), ""), employee.getPosition()))
                        .toList(),
                departments.findAll(Sort.by("id")).stream()
                        .filter(Department::isActive)
                        .map(row -> new Named(String.valueOf(row.getId()), row.getName()))
                        .toList(),
                positions.findAllByOrderBySortOrder().stream()
                        .filter(row -> row.getKind().equals("rank") && row.isActive())
                        .map(row -> new Named(String.valueOf(row.getId()), row.getName()))
                        .toList());
    }

    ListQuery.Page<Appointment> list(String employeeId) {
        applyDue();
        List<Appointment> items = jdbc.sql("select * from appointment order by appoint_date desc, id")
                .query(AppointmentService::read)
                .list()
                .stream()
                .filter(item -> Inputs.trim(employeeId).isEmpty() || item.employeeId().equals(employeeId))
                .toList();
        return new ListQuery.Page<>(items, items.size());
    }

    /** 고른 직원들에게 같은 내용의 발령을 등록한다. 한 명이라도 안 되면 모두 등록하지 않는다 */
    void create(Map<String, Object> body) {
        applyDue();
        if (!(body.get("employeeIds") instanceof List<?> raw)) {
            throw ApiException.badRequest("요청 본문을 읽을 수 없습니다.");
        }
        List<String> ids = raw.stream().map(String::valueOf).distinct().toList();
        List<Employee> targets = ids.stream()
                .map(id -> Inputs.id(id).flatMap(employees::findById).filter(AppointmentService::isActive).orElse(null))
                .toList();
        if (ids.isEmpty() || ids.size() > MAX_EMPLOYEES || targets.contains(null)) {
            throw ApiException.badRequest("재직 중인 직원을 골라 주세요.");
        }
        LocalDate date = Inputs.date(Inputs.text(body, "date"))
                .orElseThrow(() -> ApiException.badRequest("발령일을 확인해 주세요."));
        String departmentId = Inputs.text(body, "departmentId");
        String positionId = Inputs.text(body, "positionId");
        if (departmentId.isEmpty() && positionId.isEmpty()) {
            throw ApiException.badRequest("새 부서나 새 직급을 골라 주세요.");
        }
        Department department = pick(departmentId, id -> departments.findById(id).filter(Department::isActive).orElse(null),
                "사용 중인 부서를 골라 주세요.");
        Position rank = pick(positionId, id -> positions.findById(id)
                .filter(row -> row.getKind().equals("rank") && row.isActive())
                .orElse(null), "사용 중인 직급을 골라 주세요.");
        for (Employee employee : targets) {
            if (jdbc.sql("select count(*) from appointment where employee_id = ? and appoint_date > ?")
                    .params(employee.getId(), date)
                    .query(Long.class)
                    .single() > 0) {
                throw ApiException.conflict(employee.getName() + "님에게는 이보다 늦은 날짜의 발령이 있습니다.");
            }
        }
        String reason = Inputs.limit(Inputs.text(body, "reason"), 200);
        for (Employee employee : targets) {
            String currentDepartment = departmentName(employee.getDepartmentId());
            jdbc.sql("insert into appointment (employee_id, employee_name, appoint_date, department_id, position_id, reason, "
                            + "status, before_department, before_position, after_department, after_position) "
                            + "values (?, ?, ?, ?, ?, ?, 'scheduled', ?, ?, ?, ?)")
                    .params(employee.getId(), employee.getName(), date, department == null ? null : department.getId(),
                            rank == null ? null : rank.getId(), reason, currentDepartment, employee.getPosition(),
                            department == null ? currentDepartment : department.getName(),
                            rank == null ? employee.getPosition() : rank.getName())
                    .update();
        }
        applyDue();
    }

    /** 예정인 발령만 취소한다. 반영된 발령은 새 발령으로 되돌린다 */
    void cancel(String id) {
        applyDue();
        Appointment item = Inputs.id(id)
                .flatMap(key -> jdbc.sql("select * from appointment where id = ?").param(key).query(AppointmentService::read)
                        .optional())
                .orElseThrow(() -> ApiException.notFound("발령을 찾을 수 없습니다."));
        if (!item.status().equals("scheduled")) {
            throw ApiException.conflict("이미 반영된 발령은 취소할 수 없습니다.");
        }
        jdbc.sql("delete from appointment where id = ?").param(Long.valueOf(item.id())).update();
    }

    /** 고르지 않았으면 null, 골랐는데 쓸 수 없으면 거절한다 */
    private static <T> T pick(String id, Function<Long, T> find, String message) {
        if (id.isEmpty()) {
            return null;
        }
        T found = Inputs.id(id).map(find).orElse(null);
        if (found == null) {
            throw ApiException.badRequest(message);
        }
        return found;
    }

    private void lock() {
        jdbc.sql("select 1 from (select pg_advisory_xact_lock(5)) as locked").query(Integer.class).single();
    }

    private String departmentName(Long id) {
        return departments.findById(id).map(Department::getName).orElse("");
    }

    private static boolean isActive(Employee employee) {
        return employee.getStatus().equals("active");
    }

    private static Appointment read(ResultSet row, int index) throws SQLException {
        return new Appointment(row.getString("id"), row.getString("employee_id"), row.getString("employee_name"),
                row.getString("appoint_date"), Inputs.trim(row.getString("department_id")),
                Inputs.trim(row.getString("position_id")), row.getString("reason"), row.getString("status"),
                new Placement(row.getString("before_department"), row.getString("before_position")),
                new Placement(row.getString("after_department"), row.getString("after_position")));
    }
}
