package com.example.server.search;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import java.util.List;
import java.util.Locale;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** 통합검색. 조회 권한이 있는 화면의 자료만 돌려준다 */
@RestController
public class SearchController {

    private static final int MAX_RESULTS = 50;
    private static final String ENTRIES = """
            select 'employee' as type, id, name as title, coalesce(employee_no, '') as detail, 'employees' as page_id,
                   '/employees' as route, '/employees/' || id as link from employee
            union all
            select 'partner', id, name, coalesce(partner_code, ''), 'partners', '/partners', '/partners/' || id from partner
            union all
            select 'item', id, name, coalesce(item_code, ''), 'items', '/items', '/items/' || id from item
            union all
            select 'asset', id, name, 'AST-' || lpad(id::text, greatest(4, length(id::text)), '0'), 'assets', '/assets',
                   '/assets/' || id from asset
            union all
            select 'document', id, title, category, 'documents', '/documents', '/documents' from document
            """;

    record Result(String type, String id, String title, String detail, String route, String link) {
    }

    private record Entry(String pageId, Result result) {
    }

    private final JdbcClient jdbc;
    private final Access access;

    SearchController(JdbcClient jdbc, Access access) {
        this.jdbc = jdbc;
        this.access = access;
    }

    @GetMapping("/search")
    ListQuery.Page<Result> search(@RequestParam(required = false) String q) {
        access.currentAccount();
        String needle = Inputs.trim(q).toLowerCase(Locale.ROOT);
        List<Result> items = needle.isEmpty() ? List.of() : jdbc.sql(ENTRIES)
                .query((row, index) -> new Entry(row.getString("page_id"), new Result(row.getString("type"), row.getString("id"),
                        row.getString("title"), row.getString("detail"), row.getString("route"), row.getString("link"))))
                .list()
                .stream()
                .filter(entry -> (entry.result().title() + " " + entry.result().detail()).toLowerCase(Locale.ROOT).contains(needle)
                        && access.can(entry.pageId(), Action.READ))
                .limit(MAX_RESULTS)
                .map(Entry::result)
                .toList();
        return new ListQuery.Page<>(items, items.size());
    }
}
