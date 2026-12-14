package com.example.server.partner;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class PartnerService {

    private static final List<String> SORT_KEYS = List.of("partnerCode", "name", "businessNumber");

    private final PartnerRepository partners;

    public PartnerService(PartnerRepository partners) {
        this.partners = partners;
    }

    /** 거래처는 수가 많지 않아 읽어서 거른다. 수천 건을 넘기면 DB 질의로 바꾼다 */
    @Transactional(readOnly = true)
    public ListQuery.Page<PartnerView> list(Map<String, String> params) {
        ListQuery query = ListQuery.of(params, SORT_KEYS);
        String type = params.get("type");
        if (type != null && !type.equals("supplier") && !type.equals("customer")) {
            throw ApiException.badRequest("요청 조건을 확인해 주세요.");
        }
        // 최근 등록순이 기본이고, 정렬해도 같은 값끼리는 이 순서를 지킨다
        List<PartnerView> rows = partners.findAll(Sort.by(Sort.Direction.DESC, "id")).stream()
                .map(Partner::toView)
                .filter(row -> query.active() == null || row.active() == query.active())
                .filter(row -> type == null || (type.equals("supplier") ? row.isSupplier() : row.isCustomer()))
                .filter(row -> query.matches(row.name(), row.partnerCode(), row.businessNumber()))
                .toList();
        if (query.sort() != null) {
            Comparator<PartnerView> order = switch (query.sort()) {
                case "partnerCode" -> Comparator.comparing(PartnerView::partnerCode, ListQuery::compareText);
                case "businessNumber" -> Comparator.comparing(PartnerView::businessNumber, ListQuery::compareText);
                default -> Comparator.comparing(PartnerView::name, ListQuery::compareText);
            };
            rows = rows.stream().sorted(query.isDescending() ? order.reversed() : order).toList();
        }
        return query.slice(rows);
    }

    @Transactional(readOnly = true)
    public PartnerView get(String id) {
        return find(id).toView();
    }

    PartnerView create(Map<String, Object> body) {
        PartnerInput input = PartnerInput.read(body);
        checkDuplicate(input.businessNumber(), null);
        Partner partner = partners.save(Partner.register(input));
        partner.assignCode();
        return partner.toView();
    }

    PartnerView update(String id, Map<String, Object> body) {
        Partner partner = find(id);
        if (!partner.isActive()) {
            throw ApiException.conflict("폐지한 거래처는 수정할 수 없습니다.");
        }
        PartnerInput input = PartnerInput.read(body);
        checkDuplicate(input.businessNumber(), partner.getId());
        partner.apply(input);
        return partner.toView();
    }

    PartnerView setActive(String id, Map<String, Object> body) {
        Partner partner = find(id);
        partner.changeActive(Inputs.active(body));
        return partner.toView();
    }

    private void checkDuplicate(String businessNumber, Long selfId) {
        if (businessNumber.isEmpty()) {
            return;
        }
        partners.findByBusinessNumber(businessNumber)
                .filter(found -> !found.getId().equals(selfId))
                .ifPresent(found -> {
                    String message = "이미 등록된 사업자등록번호입니다.";
                    throw ApiException.conflict(message, Map.of("businessNumber", message));
                });
    }

    private Partner find(String id) {
        return Inputs.id(id)
                .flatMap(partners::findById)
                .orElseThrow(() -> ApiException.notFound("거래처를 찾을 수 없습니다."));
    }
}
