package com.example.server.asset;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import com.example.server.department.Department;
import com.example.server.department.DepartmentRepository;
import com.example.server.employee.Employee;
import com.example.server.employee.EmployeeRepository;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 자산과 실사. 유지보수도 여기서 자산을 읽고 상태를 바꾼다 */
@Service
@Transactional
public class AssetService {

    private static final List<String> CATEGORIES = List.of("medical", "it", "furniture", "supply", "other");
    private static final List<String> EDITABLE_STATUSES = List.of("active", "broken", "lost");
    private static final List<String> AUDIT_RESULTS = List.of("unchecked", "ok", "broken", "lost");
    private static final String SELECT = "select a.*, d.name as department_name, coalesce(e.name, '') as manager_name "
            + "from asset a join department d on d.id = a.department_id left join employee e on e.id = a.manager_id";

    public record Named(String id, String name) {
    }

    record Options(List<Named> departments, List<Named> employees) {
    }

    record Move(String date, String from, String to) {
    }

    public record Asset(String id, String number, String name, String category, String departmentId, String location,
            String managerId, String purchasedAt, String memo, String status, List<Move> moves, String departmentName,
            String managerName) {

        String place() {
            return (departmentName + " " + location).strip();
        }
    }

    record Entry(String assetId, String number, String name, String place, String result) {
    }

    record Audit(String id, String title, String startedAt, String closedAt, List<Entry> entries) {
    }

    private final JdbcClient jdbc;
    private final DepartmentRepository departments;
    private final EmployeeRepository employees;

    AssetService(JdbcClient jdbc, DepartmentRepository departments, EmployeeRepository employees) {
        this.jdbc = jdbc;
        this.departments = departments;
        this.employees = employees;
    }

    /** 자산, 실사, 유지보수를 바꾸는 요청은 트랜잭션이 끝날 때까지 하나씩 처리한다 */
    public void lock() {
        jdbc.sql("select 1 from (select pg_advisory_xact_lock(4)) as locked").query(Integer.class).single();
    }

    @Transactional(readOnly = true)
    Options options() {
        return new Options(
                departments.findAll(Sort.by("id")).stream()
                        .filter(Department::isActive)
                        .map(row -> new Named(String.valueOf(row.getId()), row.getName()))
                        .toList(),
                activeEmployees());
    }

    @Transactional(readOnly = true)
    public List<Named> activeEmployees() {
        return employees.findAll(Sort.by("id")).stream()
                .filter(row -> row.getStatus().equals("active"))
                .map(row -> new Named(String.valueOf(row.getId()), row.getName()))
                .toList();
    }

    @Transactional(readOnly = true)
    ListQuery.Page<Asset> list(Map<String, String> params) {
        String keyword = Inputs.trim(params.get("q")).toLowerCase(Locale.ROOT);
        List<Asset> items = all().stream()
                .filter(asset -> (asset.number() + " " + asset.name()).toLowerCase(Locale.ROOT).contains(keyword)
                        && matches(params.get("category"), asset.category())
                        && matches(params.get("departmentId"), asset.departmentId())
                        && matches(params.get("status"), asset.status()))
                .toList();
        return new ListQuery.Page<>(items, items.size());
    }

    private static boolean matches(String expected, String value) {
        return Inputs.trim(expected).isEmpty() || expected.equals(value);
    }

    @Transactional(readOnly = true)
    public List<Asset> all() {
        return jdbc.sql(SELECT + " order by a.id").query(this::read).list();
    }

    @Transactional(readOnly = true)
    Asset get(String id) {
        return find(id).orElseThrow(() -> ApiException.notFound("자산을 찾을 수 없습니다."));
    }

    /** 폐기하지 않은 자산 */
    @Transactional(readOnly = true)
    public Optional<Asset> usable(String id) {
        return find(id).filter(asset -> !asset.status().equals("disposed"));
    }

    /** 지금 상태가 from일 때만 바꾼다. 분실, 폐기한 장비는 그대로다 */
    public void changeStatus(String assetId, String from, String to) {
        jdbc.sql("update asset set status = ? where id = ? and status = ?")
                .params(to, Long.valueOf(assetId), from)
                .update();
    }

    private Optional<Asset> find(String id) {
        return Inputs.id(id).flatMap(key -> jdbc.sql(SELECT + " where a.id = ?").param(key).query(this::read).optional());
    }

    /** id가 null이면 새로 등록한다. 위치가 바뀌면 이동 기록을 남긴다 */
    String save(String id, Map<String, Object> body) {
        lock();
        Asset current = id == null ? null : get(id);
        if (current != null && current.status().equals("disposed")) {
            throw ApiException.conflict("폐기한 자산은 수정할 수 없습니다.");
        }
        String name = field(body, "name", 60);
        String category = Inputs.text(body, "category");
        String status = Inputs.text(body, "status");
        if (name.isEmpty()) {
            throw ApiException.badRequest("이름을 입력해 주세요.");
        }
        if (!CATEGORIES.contains(category)) {
            throw ApiException.badRequest("종류를 골라 주세요.");
        }
        if (!EDITABLE_STATUSES.contains(status)) {
            throw ApiException.badRequest("상태를 골라 주세요.");
        }
        // 이미 지정된 부서, 담당자는 그 뒤에 사용 중지나 퇴사가 되어도 그대로 둘 수 있다
        String departmentId = Inputs.text(body, "departmentId");
        Department department = Inputs.id(departmentId)
                .flatMap(departments::findById)
                .filter(row -> row.isActive() || current != null && departmentId.equals(current.departmentId()))
                .orElseThrow(() -> ApiException.badRequest("사용 중인 부서를 골라 주세요."));
        String managerId = Inputs.text(body, "managerId");
        Long manager = null;
        if (!managerId.isEmpty()) {
            manager = Inputs.id(managerId)
                    .flatMap(employees::findById)
                    .filter(row -> row.getStatus().equals("active") || current != null && managerId.equals(current.managerId()))
                    .map(Employee::getId)
                    .orElseThrow(() -> ApiException.badRequest("재직 중인 직원을 골라 주세요."));
        }
        List<Object> values = new java.util.ArrayList<>(List.of(name, category, status, department.getId(),
                field(body, "location", 60), field(body, "purchasedAt", 10), field(body, "memo", 200)));
        values.add(manager);
        if (current == null) {
            return jdbc.sql("insert into asset (name, category, status, department_id, location, purchased_at, memo, manager_id) "
                            + "values (?, ?, ?, ?, ?, ?, ?, ?) returning id")
                    .params(values)
                    .query(String.class)
                    .single();
        }
        values.add(Long.valueOf(current.id()));
        jdbc.sql("update asset set name = ?, category = ?, status = ?, department_id = ?, location = ?, purchased_at = ?, "
                        + "memo = ?, manager_id = ? where id = ?")
                .params(values)
                .update();
        Asset saved = get(current.id());
        if (!Objects.equals(current.departmentId(), saved.departmentId()) || !current.location().equals(saved.location())) {
            jdbc.sql("insert into asset_move (asset_id, move_date, from_place, to_place) values (?, ?, ?, ?)")
                    .params(Long.valueOf(current.id()), LocalDate.now(), current.place(), saved.place())
                    .update();
        }
        return current.id();
    }

    /** 자산은 지우지 않고 폐기한다. 진행 중인 실사에서는 뺀다 */
    String dispose(String id) {
        lock();
        Asset asset = get(id);
        if (asset.status().equals("disposed")) {
            throw ApiException.conflict("이미 폐기한 자산입니다.");
        }
        Long key = Long.valueOf(asset.id());
        jdbc.sql("update asset set status = 'disposed' where id = ?").param(key).update();
        jdbc.sql("delete from asset_audit_entry where asset_id = ? "
                        + "and audit_id in (select id from asset_audit where closed_at is null)")
                .param(key)
                .update();
        return asset.id();
    }

    @Transactional(readOnly = true)
    ListQuery.Page<Audit> audits() {
        List<Audit> items = jdbc.sql("select * from asset_audit order by id desc").query(this::readAudit).list();
        return new ListQuery.Page<>(items, items.size());
    }

    String startAudit(Map<String, Object> body) {
        lock();
        String title = field(body, "title", 60);
        if (title.isEmpty()) {
            throw ApiException.badRequest("실사 이름을 입력해 주세요.");
        }
        if (jdbc.sql("select count(*) from asset_audit where closed_at is null").query(Long.class).single() > 0) {
            throw ApiException.conflict("진행 중인 실사를 먼저 마감해 주세요.");
        }
        List<Asset> targets = all().stream().filter(asset -> !asset.status().equals("disposed")).toList();
        if (targets.isEmpty()) {
            throw ApiException.conflict("실사할 자산이 없습니다.");
        }
        String auditId = jdbc.sql("insert into asset_audit (title, started_at) values (?, ?) returning id")
                .params(title, LocalDate.now())
                .query(String.class)
                .single();
        targets.forEach(asset -> jdbc.sql("insert into asset_audit_entry (audit_id, asset_id, name, place, result) "
                        + "values (?, ?, ?, ?, 'unchecked')")
                .params(Long.valueOf(auditId), Long.valueOf(asset.id()), asset.name(), asset.place())
                .update());
        return auditId;
    }

    String mark(String id, Map<String, Object> body) {
        lock();
        Long auditId = openAudit(id);
        String result = Inputs.text(body, "result");
        int updated = !AUDIT_RESULTS.contains(result) ? 0 : Inputs.id(Inputs.text(body, "assetId"))
                .map(assetId -> jdbc.sql("update asset_audit_entry set result = ? where audit_id = ? and asset_id = ?")
                        .params(result, auditId, assetId)
                        .update())
                .orElse(0);
        if (updated == 0) {
            throw ApiException.badRequest("실사 대상과 결과를 확인해 주세요.");
        }
        return id;
    }

    /** 마감하면 분실, 고장으로 표시한 자산의 상태가 바뀐다 */
    String close(String id) {
        lock();
        Long auditId = openAudit(id);
        jdbc.sql("update asset a set status = e.result from asset_audit_entry e "
                        + "where e.audit_id = ? and e.asset_id = a.id and e.result in ('lost', 'broken')")
                .param(auditId)
                .update();
        jdbc.sql("update asset_audit set closed_at = ? where id = ?").params(LocalDate.now(), auditId).update();
        return id;
    }

    private Long openAudit(String id) {
        Audit audit = Inputs.id(id)
                .flatMap(key -> jdbc.sql("select * from asset_audit where id = ?").param(key).query(this::readAudit).optional())
                .orElseThrow(() -> ApiException.notFound("실사를 찾을 수 없습니다."));
        if (audit.closedAt() != null) {
            throw ApiException.conflict("마감한 실사는 고칠 수 없습니다.");
        }
        return Long.valueOf(audit.id());
    }

    private static String field(Map<String, Object> body, String key, int max) {
        return Inputs.limit(Inputs.text(body, key), max);
    }

    private static String number(long id) {
        return "AST-%04d".formatted(id);
    }

    private Asset read(ResultSet row, int index) throws SQLException {
        long id = row.getLong("id");
        List<Move> moves = jdbc.sql("select * from asset_move where asset_id = ? order by id")
                .param(id)
                .query((move, i) -> new Move(move.getString("move_date"), move.getString("from_place"), move.getString("to_place")))
                .list();
        return new Asset(String.valueOf(id), number(id), row.getString("name"), row.getString("category"),
                row.getString("department_id"), row.getString("location"), Inputs.trim(row.getString("manager_id")),
                row.getString("purchased_at"), row.getString("memo"), row.getString("status"), moves,
                row.getString("department_name"), row.getString("manager_name"));
    }

    private Audit readAudit(ResultSet row, int index) throws SQLException {
        long id = row.getLong("id");
        List<Entry> entries = jdbc.sql("select * from asset_audit_entry where audit_id = ? order by asset_id")
                .param(id)
                .query((entry, i) -> new Entry(entry.getString("asset_id"), number(entry.getLong("asset_id")),
                        entry.getString("name"), entry.getString("place"), entry.getString("result")))
                .list();
        return new Audit(String.valueOf(id), row.getString("title"), row.getString("started_at"), row.getString("closed_at"),
                entries);
    }
}
