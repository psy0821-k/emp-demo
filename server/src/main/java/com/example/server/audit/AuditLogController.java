package com.example.server.audit;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ApiException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** 감사 로그는 조회만 한다. 수정, 삭제 요청은 없다 */
@RestController
public class AuditLogController {

    private static final int DEFAULT_SIZE = 20;
    private static final int MAX_SIZE = 100;
    private static final LocalDate EARLIEST = LocalDate.of(2000, 1, 1);
    private static final LocalDate LATEST = LocalDate.of(9999, 1, 1);

    record Entry(String id, String at, String actor, String action, String target) {
    }

    record Entries(List<Entry> items, long totalCount) {
    }

    private final AuditLogRepository logs;
    private final Access access;

    AuditLogController(AuditLogRepository logs, Access access) {
        this.logs = logs;
        this.access = access;
    }

    /** 작업자 이름(일부)과 기간(양 끝 포함)으로 거른다. 최근 것이 먼저다 */
    @GetMapping("/audit-logs")
    Entries list(@RequestParam Map<String, String> params) {
        access.require("audit-logs", Action.READ);
        String actor = Objects.requireNonNullElse(params.get("actor"), "").strip().toLowerCase(Locale.ROOT);
        String pattern = "%" + actor.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
        Instant from = startOfDay(date(params.get("from"), EARLIEST));
        Instant until = startOfDay(date(params.get("to"), LATEST).plusDays(1));
        int page = positive(params.get("page"), 1);
        int size = Math.min(positive(params.get("size"), DEFAULT_SIZE), MAX_SIZE);
        var found = logs.search(pattern, from, until, PageRequest.of(page - 1, size, Sort.by(Sort.Direction.DESC, "id")));
        return new Entries(found.getContent().stream()
                .map(log -> new Entry(String.valueOf(log.getId()), log.getAt().toString(), log.getActor(), log.getAction(),
                        log.getTarget()))
                .toList(), found.getTotalElements());
    }

    private static LocalDate date(String raw, LocalDate fallback) {
        if (raw == null || raw.isEmpty()) {
            return fallback;
        }
        try {
            LocalDate date = LocalDate.parse(raw);
            if (date.isBefore(EARLIEST) || date.isAfter(LATEST)) {
                throw ApiException.badRequest("요청 조건을 확인해 주세요.");
            }
            return date;
        } catch (DateTimeParseException error) {
            throw ApiException.badRequest("요청 조건을 확인해 주세요.");
        }
    }

    private static Instant startOfDay(LocalDate date) {
        return date.atStartOfDay(ZoneId.systemDefault()).toInstant();
    }

    private static int positive(String raw, int fallback) {
        return raw != null && raw.matches("[1-9]\\d{0,5}") ? Integer.parseInt(raw) : fallback;
    }
}
