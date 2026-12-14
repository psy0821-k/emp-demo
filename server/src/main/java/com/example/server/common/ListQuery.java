package com.example.server.common;

import java.text.Collator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;

/** 목록 요청의 `q`, `active`, `sort`, `dir`, `page`, `size`. 형식이 틀리면 400이다(목 서버와 같은 규칙) */
public record ListQuery(String keyword, Boolean active, String sort, boolean isDescending, int page, int size) {

    private static final int DEFAULT_SIZE = 20;
    /** CSV 내려받기가 500건씩 요청한다 */
    private static final int MAX_SIZE = 500;

    public record Page<T>(List<T> items, long totalCount) {
    }

    public static ListQuery of(Map<String, String> params, List<String> sortKeys) {
        String active = params.get("active");
        String sort = params.get("sort");
        String dir = params.get("dir");
        check(active == null || active.equals("true") || active.equals("false"));
        check(sort == null ? dir == null : sortKeys.contains(sort) && (dir == null || dir.equals("asc") || dir.equals("desc")));
        int page = positive(params.get("page"), 1);
        int size = positive(params.get("size"), DEFAULT_SIZE);
        check(size <= MAX_SIZE);
        String keyword = Objects.requireNonNullElse(params.get("q"), "").strip().toLowerCase(Locale.ROOT);
        return new ListQuery(keyword, active == null ? null : Boolean.valueOf(active), sort, "desc".equals(dir), page, size);
    }

    /** 검색어가 비었거나 값 중 하나에 들어 있는지 */
    public boolean matches(String... values) {
        return keyword.isEmpty() || List.of(values).stream().anyMatch(value -> value.toLowerCase(Locale.ROOT).contains(keyword));
    }

    public <T> Page<T> slice(List<T> rows) {
        int from = (int) Math.min((long) (page - 1) * size, rows.size());
        return new Page<>(rows.subList(from, Math.min(from + size, rows.size())), rows.size());
    }

    /** 글자는 한국어 순서로 비교한다. Collator는 스레드에 안전하지 않아 쓸 때마다 만든다 */
    public static int compareText(String left, String right) {
        return Collator.getInstance(Locale.KOREAN).compare(left, right);
    }

    private static int positive(String raw, int fallback) {
        if (raw == null || raw.isEmpty()) {
            return fallback;
        }
        check(raw.matches("\\d{1,6}") && Integer.parseInt(raw) > 0);
        return Integer.parseInt(raw);
    }

    private static void check(boolean isValid) {
        if (!isValid) {
            throw ApiException.badRequest("요청 조건을 확인해 주세요.");
        }
    }
}
