package com.example.server.translation;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ListQuery;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/translations")
public class TranslationController {

    private static final String PAGE_ID = "translations";

    private final TranslationService translations;
    private final Access access;

    TranslationController(TranslationService translations, Access access) {
        this.translations = translations;
        this.access = access;
    }

    /** 모든 화면이 이름을 번역하려고 읽으므로 로그인만 확인한다 */
    @GetMapping
    ListQuery.Page<TranslationService.Entry> search(@RequestParam Map<String, String> params) {
        access.currentAccount();
        return translations.search(params.getOrDefault("kind", ""), ListQuery.of(params, List.of()));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    TranslationService.Entry add(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        return translations.add(body);
    }

    @PutMapping("/{id}")
    TranslationService.Entry change(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        return translations.change(id, body);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@PathVariable String id) {
        access.require(PAGE_ID, Action.DELETE);
        translations.remove(id);
    }
}
