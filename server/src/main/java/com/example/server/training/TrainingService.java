package com.example.server.training;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.employee.Employee;
import com.example.server.employee.EmployeeRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class TrainingService {

    record Person(String id, String name) {
    }

    record Options(List<Person> employees) {
    }

    record Enrollment(String id, String employeeId, String employeeName, String status) {
    }

    record Course(String id, String title, String description, String date, int capacity, long takenSeats, boolean required, String approval,
            List<Enrollment> enrollments) {
    }

    record Courses(List<Course> items, long totalCount) {
    }

    record Missing(String employeeId, String employeeName, List<String> courseTitles) {
    }

    record MissingList(List<Missing> items, long totalCount) {
    }

    private final JdbcClient jdbc;
    private final EmployeeRepository employees;

    TrainingService(JdbcClient jdbc, EmployeeRepository employees) {
        this.jdbc = jdbc;
        this.employees = employees;
    }

    @Transactional(readOnly = true)
    Options options() {
        return new Options(activeEmployees().stream()
                .map(employee -> new Person(String.valueOf(employee.getId()), employee.getName()))
                .toList());
    }

    /** 교육일이 늦은 것부터 */
    @Transactional(readOnly = true)
    Courses courses() {
        List<Course> items = read("select * from training_course order by course_date desc, id");
        return new Courses(items, items.size());
    }

    /** 재직 중인 직원 가운데 필수 과정을 수료하지 않은 사람 */
    @Transactional(readOnly = true)
    MissingList missing() {
        List<Course> required = read("select * from training_course where required order by id");
        List<Missing> items = activeEmployees().stream()
                .map(employee -> {
                    String id = String.valueOf(employee.getId());
                    return new Missing(id, employee.getName(), required.stream()
                            .filter(course -> course.enrollments().stream()
                                    .noneMatch(row -> row.employeeId().equals(id) && row.status().equals("completed")))
                            .map(Course::title)
                            .toList());
                })
                .filter(row -> !row.courseTitles().isEmpty())
                .toList();
        return new MissingList(items, items.size());
    }

    void addCourse(Map<String, Object> body) {
        String title = Inputs.limit(Inputs.text(body, "title"), 60);
        if (title.isEmpty()) {
            throw ApiException.badRequest("과정 이름을 입력해 주세요.");
        }
        LocalDate date = Inputs.date(Inputs.text(body, "date"))
                .orElseThrow(() -> ApiException.badRequest("교육일을 입력해 주세요."));
        int capacity = Inputs.integer(body.get("capacity"), 1, 1000)
                .orElseThrow(() -> ApiException.badRequest("정원은 1~1000명입니다."));
        String description = Inputs.limit(Inputs.text(body, "description"), 500);
        jdbc.sql("insert into training_course (title, description, course_date, capacity, required, approval) "
                        + "values (?, ?, ?, ?, ?, ?)")
                .params(title, description, date, capacity, Boolean.TRUE.equals(body.get("required")),
                        Inputs.text(body, "approval").equals("manager") ? "manager" : "auto")
                .update();
    }

    void enroll(String courseId, Map<String, Object> body) {
        Course course = lockCourse(courseId, "과정을 찾을 수 없습니다.");
        Employee employee = Inputs.id(Inputs.text(body, "employeeId"))
                .flatMap(employees::findById)
                .filter(found -> found.getStatus().equals("active"))
                .orElseThrow(() -> ApiException.badRequest("직원을 골라 주세요."));
        String employeeId = String.valueOf(employee.getId());
        if (course.enrollments().stream()
                .anyMatch(row -> row.employeeId().equals(employeeId) && !row.status().equals("rejected"))) {
            throw ApiException.conflict("이미 신청한 직원입니다.");
        }
        requireSeat(course);
        jdbc.sql("insert into training_enrollment (course_id, employee_id, employee_name, status) values (?, ?, ?, ?)")
                .params(Long.valueOf(course.id()), employee.getId(), employee.getName(),
                        course.approval().equals("auto") ? "confirmed" : "pending")
                .update();
    }

    /** 승인과 반려는 대기 중인 신청에, 수료는 교육일부터 확정한 신청에만 한다 */
    void decide(String courseId, String enrollmentId, String action) {
        if (action.isEmpty()) {
            throw ApiException.notFound("알 수 없는 요청입니다.");
        }
        Course course = lockCourse(courseId, "신청을 찾을 수 없습니다.");
        Enrollment enrollment = course.enrollments().stream()
                .filter(row -> row.id().equals(enrollmentId))
                .findFirst()
                .orElseThrow(() -> ApiException.notFound("신청을 찾을 수 없습니다."));
        if (action.equals("complete")) {
            if (!enrollment.status().equals("confirmed")) {
                throw ApiException.conflict("확정한 신청만 수료 처리할 수 있습니다.");
            }
            if (LocalDate.now().isBefore(LocalDate.parse(course.date()))) {
                throw ApiException.conflict("교육일부터 수료 처리할 수 있습니다.");
            }
        } else if (!enrollment.status().equals("pending")) {
            throw ApiException.conflict("대기 중인 신청이 아닙니다.");
        }
        if (action.equals("approve")) {
            requireSeat(course);
        }
        String status = switch (action) {
            case "approve" -> "confirmed";
            case "reject" -> "rejected";
            default -> "completed";
        };
        jdbc.sql("update training_enrollment set status = ? where id = ?")
                .params(status, Long.valueOf(enrollment.id()))
                .update();
    }

    private static void requireSeat(Course course) {
        if (course.takenSeats() >= course.capacity()) {
            throw ApiException.conflict("정원이 찼습니다.");
        }
    }

    /** 정원을 넘기지 않게 과정을 먼저 잠근 뒤 읽는다. 읽고 나서 잠그면 앞 요청의 신청이 빠진다 */
    private Course lockCourse(String id, String notFoundMessage) {
        Long courseId = Inputs.id(id)
                .flatMap(key -> jdbc.sql("select id from training_course where id = ? for update").param(key)
                        .query(Long.class).optional())
                .orElseThrow(() -> ApiException.notFound(notFoundMessage));
        return read("select * from training_course where id = " + courseId).getFirst();
    }

    /** 자리를 차지한 인원은 확정과 수료를 센다. sql에는 상수와 숫자 id만 넣는다 */
    private List<Course> read(String sql) {
        Map<Long, List<Enrollment>> enrollments = jdbc.sql("select * from training_enrollment order by id").query()
                .listOfRows()
                .stream()
                .collect(Collectors.groupingBy(row -> (Long) row.get("course_id"),
                        Collectors.mapping(row -> new Enrollment(String.valueOf(row.get("id")),
                                String.valueOf(row.get("employee_id")), (String) row.get("employee_name"),
                                (String) row.get("status")), Collectors.toList())));
        return jdbc.sql(sql)
                .query((row, index) -> {
                    List<Enrollment> own = enrollments.getOrDefault(row.getLong("id"), List.of());
                    long taken = own.stream()
                            .filter(entry -> entry.status().equals("confirmed") || entry.status().equals("completed"))
                            .count();
                    return new Course(row.getString("id"), row.getString("title"), row.getString("description"),
                            row.getString("course_date"),
                            row.getInt("capacity"), taken, row.getBoolean("required"), row.getString("approval"), own);
                })
                .list();
    }

    private List<Employee> activeEmployees() {
        return employees.findAll(Sort.by("id")).stream().filter(employee -> employee.getStatus().equals("active")).toList();
    }
}
