package com.example.server.supply;

import com.example.server.auth.Access;
import com.example.server.auth.Account;
import com.example.server.auth.Action;
import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import com.example.server.department.Department;
import com.example.server.department.DepartmentRepository;
import com.example.server.inventory.StockMovementService;
import com.example.server.item.Item;
import com.example.server.item.ItemRepository;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** 부서별 공급. 지급하면 재고가 줄어든다 */
@RestController
@RequestMapping("/supplies")
@Transactional
public class SupplyController {

    private static final String PAGE_ID = "supplies";
    private static final int MAX_QUANTITY = 10_000;

    record Named(String id, String name) {
    }

    record Available(String id, String name, int available) {
    }

    record Options(List<Named> departments, List<Available> items) {
    }

    record Request(String id, String departmentName, String itemId, String itemName, int quantity, String note,
            String requesterName, String requestedAt, String status, String handledAt, String reason) {
    }

    record Used(String departmentName, String itemName, long quantity) {
    }

    record Usage(String month, List<Used> items) {
    }

    private final JdbcClient jdbc;
    private final DepartmentRepository departments;
    private final ItemRepository items;
    private final StockMovementService stocks;
    private final Access access;

    SupplyController(JdbcClient jdbc, DepartmentRepository departments, ItemRepository items, StockMovementService stocks,
            Access access) {
        this.jdbc = jdbc;
        this.departments = departments;
        this.items = items;
        this.stocks = stocks;
        this.access = access;
    }

    @GetMapping("/options")
    Options options() {
        access.require(PAGE_ID, Action.READ);
        return new Options(
                departments.findAll(Sort.by("id")).stream()
                        .filter(Department::isActive)
                        .map(row -> new Named(String.valueOf(row.getId()), row.getName()))
                        .toList(),
                items.findAll(Sort.by("id")).stream()
                        .filter(Item::isActive)
                        .map(item -> new Available(String.valueOf(item.getId()), item.getName(),
                                stocks.availableQuantity(item.getId())))
                        .toList());
    }

    /** 그 달에 지급한 수량을 부서와 품목별로 더한다 */
    @GetMapping("/usage")
    Usage usage(@RequestParam(required = false) String month) {
        access.require(PAGE_ID, Action.READ);
        String target = month == null ? LocalDate.now().toString().substring(0, 7) : month;
        List<Used> used = jdbc.sql("select department_name, max(item_name) as item_name, sum(quantity) as total "
                        + "from supply_request where status = 'issued' and to_char(handled_at, 'YYYY-MM') = ? "
                        + "group by department_name, item_id order by department_name, item_name")
                .param(target)
                .query((row, index) -> new Used(row.getString("department_name"), row.getString("item_name"),
                        row.getLong("total")))
                .list();
        return new Usage(target, used);
    }

    @GetMapping
    ListQuery.Page<Request> list() {
        access.require(PAGE_ID, Action.READ);
        List<Request> rows = jdbc.sql("select * from supply_request order by id desc").query(SupplyController::read).list();
        return new ListQuery.Page<>(rows, rows.size());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void request(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        Department department = Inputs.id(Inputs.text(body, "departmentId"))
                .flatMap(departments::findById)
                .filter(Department::isActive)
                .orElseThrow(() -> ApiException.badRequest("부서를 골라 주세요."));
        Item item = Inputs.id(Inputs.text(body, "itemId"))
                .flatMap(items::findById)
                .filter(Item::isActive)
                .orElseThrow(() -> ApiException.badRequest("품목을 골라 주세요."));
        int quantity = Inputs.integer(body.get("quantity"), 1, MAX_QUANTITY)
                .orElseThrow(() -> ApiException.badRequest("수량을 확인해 주세요."));
        jdbc.sql("insert into supply_request (department_name, item_id, item_name, quantity, note, requester_name, "
                        + "requested_at, status) values (?, ?, ?, ?, ?, ?, ?, 'requested')")
                .params(department.getName(), item.getId(), item.getName(), quantity,
                        Inputs.limit(Inputs.text(body, "note"), 200), access.currentAccount().getName(), LocalDate.now())
                .update();
    }

    /** 모자라면 아무것도 바꾸지 않는다 */
    @PostMapping("/{id}/issue")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void issue(@PathVariable String id) {
        access.require(PAGE_ID, Action.UPDATE);
        Request request = findWaiting(id);
        Account me = access.currentAccount();
        stocks.issue(Long.valueOf(request.itemId()), request.itemName(), request.quantity(), me.getName(),
                "부서 공급: " + request.departmentName());
        jdbc.sql("update supply_request set status = 'issued', handled_at = ? where id = ?")
                .params(LocalDate.now(), Long.valueOf(request.id()))
                .update();
    }

    @PostMapping("/{id}/reject")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reject(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        Request request = findWaiting(id);
        String reason = Inputs.limit(Inputs.text(body, "reason"), 200);
        if (reason.isEmpty()) {
            throw ApiException.badRequest("반려 사유를 입력해 주세요.");
        }
        jdbc.sql("update supply_request set status = 'rejected', reason = ?, handled_at = ? where id = ?")
                .params(reason, LocalDate.now(), Long.valueOf(request.id()))
                .update();
    }

    /** 두 번 처리하지 않게 요청을 잠그고 읽는다 */
    private Request findWaiting(String id) {
        Request request = Inputs.id(id)
                .flatMap(key -> jdbc.sql("select * from supply_request where id = ? for update").param(key)
                        .query(SupplyController::read).optional())
                .orElseThrow(() -> ApiException.notFound("요청을 찾을 수 없습니다."));
        if (!request.status().equals("requested")) {
            throw ApiException.conflict("이미 처리한 요청입니다.");
        }
        return request;
    }

    private static Request read(ResultSet row, int index) throws SQLException {
        return new Request(row.getString("id"), row.getString("department_name"), row.getString("item_id"),
                row.getString("item_name"), row.getInt("quantity"), row.getString("note"), row.getString("requester_name"),
                row.getString("requested_at"), row.getString("status"), Inputs.trim(row.getString("handled_at")),
                row.getString("reason"));
    }
}
