package com.example.server.translation;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 서버에 등록한 이름의 번역. 규칙과 문구는 목 서버(translation-logic.ts)와 같다 */
@Service
@Transactional
public class TranslationService {

    private static final int TEXT_MAX = 100;
    private static final List<String> KINDS =
            List.of("department", "position", "itemCategory", "unit", "warehouse", "role", "other");

    record Entry(String id, String kind, String ko, String en) {
    }

    private record Input(String kind, String ko, String en) {
    }

    private final JdbcClient jdbc;

    TranslationService(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /** 등록한 순서. 검색어는 한국어와 영어 이름에서 찾는다 */
    @Transactional(readOnly = true)
    ListQuery.Page<Entry> search(String kind, ListQuery query) {
        return query.slice(jdbc.sql("select * from translation order by id")
                .query((row, index) -> new Entry(row.getString("id"), row.getString("kind"), row.getString("ko"),
                        row.getString("en")))
                .list()
                .stream()
                .filter(entry -> kind.isEmpty() || entry.kind().equals(kind))
                .filter(entry -> query.matches(entry.ko(), entry.en()))
                .toList());
    }

    Entry add(Map<String, Object> body) {
        Input input = read(body);
        requireUnique(input, 0);
        Long id = jdbc.sql("insert into translation (kind, ko, en) values (?, ?, ?) returning id")
                .params(input.kind(), input.ko(), input.en())
                .query(Long.class)
                .single();
        return new Entry(String.valueOf(id), input.kind(), input.ko(), input.en());
    }

    Entry change(String id, Map<String, Object> body) {
        Input input = read(body);
        long key = existing(id);
        requireUnique(input, key);
        jdbc.sql("update translation set kind = ?, ko = ?, en = ? where id = ?")
                .params(input.kind(), input.ko(), input.en(), key)
                .update();
        return new Entry(id, input.kind(), input.ko(), input.en());
    }

    void remove(String id) {
        jdbc.sql("delete from translation where id = ?").param(existing(id)).update();
    }

    private long existing(String id) {
        return Inputs.id(id)
                .flatMap(key -> jdbc.sql("select id from translation where id = ?").param(key).query(Long.class).optional())
                .orElseThrow(() -> ApiException.notFound("번역을 찾을 수 없습니다."));
    }

    /** 같은 종류에 같은 한국어 이름은 하나만 둔다. 수정 중인 항목은 제외한다 */
    private void requireUnique(Input input, long exceptId) {
        boolean isTaken = jdbc.sql("select count(*) from translation where kind = ? and ko = ? and id <> ?")
                .params(input.kind(), input.ko(), exceptId)
                .query(Long.class)
                .single() > 0;
        if (isTaken) {
            throw ApiException.conflict("이미 번역이 있는 이름입니다.");
        }
    }

    private static Input read(Map<String, Object> body) {
        Input input = new Input(Inputs.text(body, "kind"), Inputs.text(body, "ko"), Inputs.text(body, "en"));
        Map<String, String> errors = new LinkedHashMap<>();
        if (!KINDS.contains(input.kind())) {
            errors.put("kind", "종류를 확인해 주세요.");
        }
        if (input.ko().isEmpty() || input.ko().length() > TEXT_MAX) {
            errors.put("ko", "한국어 이름을 확인해 주세요.");
        }
        if (input.en().isEmpty() || input.en().length() > TEXT_MAX) {
            errors.put("en", "영어 이름을 확인해 주세요.");
        }
        if (!errors.isEmpty()) {
            throw ApiException.invalidFields(errors);
        }
        return input;
    }
}
