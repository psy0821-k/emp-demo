package com.example.server.maintenance;

import com.example.server.asset.AssetService;
import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** 고장 접수와 정기 점검. 접수와 완료는 장비의 상태도 바꾼다 */
@RestController
@RequestMapping("/maintenance")
@Transactional
public class MaintenanceController {

    private static final String REPAIRS = "maintenance";
    private static final String CHECKS = "maintenance-checks";

    record Options(List<AssetService.Named> assets, List<AssetService.Named> employees) {
    }

    record Repair(String id, String assetId, String assetNumber, String assetName, String symptom, String reporterName,
            String reportedAt, String status, String workerName, String dueDate, String instruction, String result,
            String doneAt) {
    }

    record Log(String date, String note) {
    }

    record Plan(String id, String assetId, String assetNumber, String assetName, String title, int intervalMonths,
            String nextDate, List<Log> logs, boolean isOverdue) {
    }

    private final JdbcClient jdbc;
    private final AssetService assets;
    private final Access access;

    MaintenanceController(JdbcClient jdbc, AssetService assets, Access access) {
        this.jdbc = jdbc;
        this.assets = assets;
        this.access = access;
    }

    @GetMapping("/options")
    Options options() {
        access.requireAny(Action.READ, REPAIRS, CHECKS);
        return new Options(assets.all().stream()
                .filter(asset -> !asset.status().equals("disposed"))
                .map(asset -> new AssetService.Named(asset.id(), asset.number() + " " + asset.name()))
                .toList(), assets.activeEmployees());
    }

    @GetMapping("/requests")
    ListQuery.Page<Repair> requests() {
        access.require(REPAIRS, Action.READ);
        List<Repair> items = jdbc.sql("select * from repair_request order by id desc").query(MaintenanceController::repair).list();
        return new ListQuery.Page<>(items, items.size());
    }

    @PostMapping("/requests")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void report(@RequestBody Map<String, Object> body) {
        access.require(REPAIRS, Action.CREATE);
        assets.lock();
        AssetService.Asset asset = usableAsset(body);
        String symptom = field(body, "symptom", 200);
        if (symptom.isEmpty()) {
            throw ApiException.badRequest("증상을 입력해 주세요.");
        }
        jdbc.sql("insert into repair_request (asset_id, asset_number, asset_name, symptom, reporter_name, reported_at, status) "
                        + "values (?, ?, ?, ?, ?, ?, 'reported')")
                .params(Long.valueOf(asset.id()), asset.number(), asset.name(), symptom, access.currentAccount().getName(),
                        LocalDate.now())
                .update();
        assets.changeStatus(asset.id(), "active", "broken");
    }

    /** 작업 지시. 완료 전이면 담당자를 다시 정할 수 있다 */
    @PostMapping("/requests/{id}/assign")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void assign(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(REPAIRS, Action.UPDATE);
        assets.lock();
        Repair request = findRepair(id);
        if (request.status().equals("done")) {
            throw ApiException.conflict("완료한 접수는 바꿀 수 없습니다.");
        }
        String workerId = Inputs.text(body, "workerId");
        String workerName = assets.activeEmployees().stream()
                .filter(row -> row.id().equals(workerId))
                .map(AssetService.Named::name)
                .findFirst()
                .orElseThrow(() -> ApiException.badRequest("작업자를 골라 주세요."));
        LocalDate dueDate = Inputs.date(Inputs.text(body, "dueDate"))
                .orElseThrow(() -> ApiException.badRequest("완료 예정일을 입력해 주세요."));
        jdbc.sql("update repair_request set status = 'assigned', worker_name = ?, due_date = ?, instruction = ? where id = ?")
                .params(workerName, dueDate, field(body, "instruction", 200), Long.valueOf(request.id()))
                .update();
    }

    /** 완료하면 그 장비에 남은 접수가 없을 때 사용 중으로 되돌린다 */
    @PostMapping("/requests/{id}/complete")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void complete(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(REPAIRS, Action.UPDATE);
        assets.lock();
        Repair request = findRepair(id);
        if (!request.status().equals("assigned")) {
            throw ApiException.conflict("작업 지시한 접수만 완료할 수 있습니다.");
        }
        String result = field(body, "result", 200);
        if (result.isEmpty()) {
            throw ApiException.badRequest("처리 결과를 입력해 주세요.");
        }
        jdbc.sql("update repair_request set status = 'done', result = ?, done_at = ? where id = ?")
                .params(result, LocalDate.now(), Long.valueOf(request.id()))
                .update();
        long open = jdbc.sql("select count(*) from repair_request where asset_id = ? and status <> 'done'")
                .param(Long.valueOf(request.assetId()))
                .query(Long.class)
                .single();
        if (open == 0) {
            assets.changeStatus(request.assetId(), "broken", "active");
        }
    }

    @GetMapping("/plans")
    ListQuery.Page<Plan> plans() {
        access.require(CHECKS, Action.READ);
        List<Plan> items = jdbc.sql("select * from check_plan order by next_date, id").query(this::plan).list();
        return new ListQuery.Page<>(items, items.size());
    }

    @PostMapping("/plans")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void addPlan(@RequestBody Map<String, Object> body) {
        access.require(CHECKS, Action.CREATE);
        assets.lock();
        AssetService.Asset asset = usableAsset(body);
        String title = field(body, "title", 60);
        if (title.isEmpty()) {
            throw ApiException.badRequest("점검 이름을 입력해 주세요.");
        }
        int interval = Inputs.integer(body.get("intervalMonths"), 1, 60)
                .orElseThrow(() -> ApiException.badRequest("주기는 1~60개월입니다."));
        LocalDate nextDate = Inputs.date(Inputs.text(body, "nextDate"))
                .orElseThrow(() -> ApiException.badRequest("첫 점검일을 입력해 주세요."));
        jdbc.sql("insert into check_plan (asset_id, asset_number, asset_name, title, interval_months, next_date) "
                        + "values (?, ?, ?, ?, ?, ?)")
                .params(Long.valueOf(asset.id()), asset.number(), asset.name(), title, interval, nextDate)
                .update();
    }

    /** 점검을 마치면 오늘부터 주기만큼 뒤로 다음 점검일을 잡는다 */
    @PostMapping("/plans/{id}/complete")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void completePlan(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(CHECKS, Action.UPDATE);
        assets.lock();
        Plan plan = Inputs.id(id)
                .flatMap(key -> jdbc.sql("select * from check_plan where id = ?").param(key).query(this::plan).optional())
                .orElseThrow(() -> ApiException.notFound("점검을 찾을 수 없습니다."));
        LocalDate today = LocalDate.now();
        jdbc.sql("update check_plan set next_date = ? where id = ?")
                .params(today.plusMonths(plan.intervalMonths()), Long.valueOf(plan.id()))
                .update();
        jdbc.sql("insert into check_log (plan_id, log_date, note) values (?, ?, ?)")
                .params(Long.valueOf(plan.id()), today, field(body, "note", 200))
                .update();
    }

    @DeleteMapping("/plans/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void removePlan(@PathVariable String id) {
        access.require(CHECKS, Action.DELETE);
        int removed = Inputs.id(id).map(key -> jdbc.sql("delete from check_plan where id = ?").param(key).update()).orElse(0);
        if (removed == 0) {
            throw ApiException.notFound("점검을 찾을 수 없습니다.");
        }
    }

    private AssetService.Asset usableAsset(Map<String, Object> body) {
        return assets.usable(Inputs.text(body, "assetId")).orElseThrow(() -> ApiException.badRequest("장비를 골라 주세요."));
    }

    private Repair findRepair(String id) {
        return Inputs.id(id)
                .flatMap(key -> jdbc.sql("select * from repair_request where id = ?").param(key)
                        .query(MaintenanceController::repair).optional())
                .orElseThrow(() -> ApiException.notFound("접수를 찾을 수 없습니다."));
    }

    private static String field(Map<String, Object> body, String key, int max) {
        return Inputs.limit(Inputs.text(body, key), max);
    }

    private static Repair repair(ResultSet row, int index) throws SQLException {
        return new Repair(row.getString("id"), row.getString("asset_id"), row.getString("asset_number"),
                row.getString("asset_name"), row.getString("symptom"), row.getString("reporter_name"),
                row.getString("reported_at"), row.getString("status"), row.getString("worker_name"),
                Inputs.trim(row.getString("due_date")), row.getString("instruction"), row.getString("result"),
                Inputs.trim(row.getString("done_at")));
    }

    private Plan plan(ResultSet row, int index) throws SQLException {
        List<Log> logs = jdbc.sql("select * from check_log where plan_id = ? order by id")
                .param(row.getLong("id"))
                .query((log, i) -> new Log(log.getString("log_date"), log.getString("note")))
                .list();
        LocalDate nextDate = row.getObject("next_date", LocalDate.class);
        return new Plan(row.getString("id"), row.getString("asset_id"), row.getString("asset_number"),
                row.getString("asset_name"), row.getString("title"), row.getInt("interval_months"), nextDate.toString(), logs,
                nextDate.isBefore(LocalDate.now()));
    }
}
