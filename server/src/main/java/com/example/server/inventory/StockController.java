package com.example.server.inventory;

import static com.example.server.inventory.InventoryPages.*;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ApiException;
import com.example.server.common.ListQuery;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class StockController {

    private final StockQueryService query;
    private final StockMovementService movements;
    private final Access access;

    StockController(StockQueryService query, StockMovementService movements, Access access) {
        this.query = query;
        this.movements = movements;
        this.access = access;
    }

    @GetMapping("/stocks")
    ListQuery.Page<StockView> stocks(@RequestParam Map<String, String> params) {
        access.requireAny(Action.READ, STOCKS, RELEASE, TRANSFER, COUNT, SAFETY, ORDERS, REORDER);
        return query.list(params);
    }

    @GetMapping("/stock-movements")
    ListQuery.Page<MovementView> movements(@RequestParam Map<String, String> params) {
        access.require(MOVEMENTS, Action.READ);
        return query.movements(params);
    }

    /** 입고, 출고, 이동, 조정은 같은 주소를 쓰고 유형마다 권한이 다르다 */
    @PostMapping("/stock-movements")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void move(@RequestBody Map<String, Object> body) {
        String actor = access.currentAccount().getName();
        switch (body.get("type") instanceof String type ? type : "") {
            case "receive" -> {
                access.require(RECEIVE, Action.CREATE);
                movements.receive(body, actor);
            }
            case "release" -> {
                access.require(RELEASE, Action.CREATE);
                movements.release(body, actor);
            }
            case "transfer" -> {
                access.require(TRANSFER, Action.CREATE);
                movements.transfer(body, actor);
            }
            case "adjust" -> {
                access.require(COUNT, Action.CREATE);
                movements.adjust(body, actor);
            }
            default -> throw ApiException.badRequest("요청 본문을 읽을 수 없습니다.");
        }
    }
}
