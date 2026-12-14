package com.example.server.partner;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ListQuery;
import java.util.Map;
import org.springframework.http.HttpStatus;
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
@RequestMapping("/partners")
public class PartnerController {

    private static final String PAGE_ID = "partners";
    /** 거래처를 선택지로 보여 주는 화면들. 그 화면의 조회 권한만 있어도 목록을 읽는다 */
    private static final String[] LIST_PAGE_IDS = {PAGE_ID, "inventory-receive", "inventory-release", "inventory-orders"};

    record BusinessStatus(String status, boolean isSample) {
    }

    private final PartnerService partners;
    private final Access access;

    public PartnerController(PartnerService partners, Access access) {
        this.partners = partners;
        this.access = access;
    }

    @GetMapping
    ListQuery.Page<PartnerView> list(@RequestParam Map<String, String> params) {
        access.requireAny(Action.READ, LIST_PAGE_IDS);
        return partners.list(params);
    }

    /** 국세청 인증 키가 없어 시험 응답을 준다. 끝자리가 0이면 폐업, 아니면 영업 중이다 */
    @GetMapping("/business-status")
    BusinessStatus businessStatus(@RequestParam(defaultValue = "") String number) {
        access.require(PAGE_ID, Action.READ);
        return new BusinessStatus(number.endsWith("0") ? "closed" : "active", true);
    }

    @GetMapping("/{id}")
    PartnerView get(@PathVariable String id) {
        access.require(PAGE_ID, Action.READ);
        return partners.get(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    PartnerView create(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        return partners.create(body);
    }

    @PutMapping("/{id}")
    PartnerView update(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        return partners.update(id, body);
    }

    @PutMapping("/{id}/active")
    PartnerView setActive(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        return partners.setActive(id, body);
    }
}
