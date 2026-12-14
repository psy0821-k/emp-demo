package com.example.server.item;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class UnitService {

    private static final int NAME_MAX = 10;

    public record View(String id, String name, boolean active) {
    }

    private final UnitRepository units;
    private final ItemRepository items;

    public UnitService(UnitRepository units, ItemRepository items) {
        this.units = units;
        this.items = items;
    }

    @Transactional(readOnly = true)
    public List<View> list() {
        return units.findAll(Sort.by("id")).stream().map(UnitService::toView).toList();
    }

    View create(Map<String, Object> body) {
        String name = Names.read(body, NAME_MAX);
        if (units.findAll().stream().anyMatch(unit -> unit.getName().equals(name))) {
            throw ApiException.conflict("이미 있는 단위입니다.", Map.of("name", "이미 있는 이름입니다."));
        }
        return toView(units.save(new Unit(name)));
    }

    View setActive(String id, Map<String, Object> body) {
        Unit unit = Inputs.id(id)
                .flatMap(units::findById)
                .orElseThrow(() -> ApiException.notFound("단위를 찾을 수 없습니다."));
        boolean active = Inputs.active(body);
        if (!active && items.existsByUnitIdAndActiveTrue(unit.getId())) {
            throw ApiException.conflict("사용 중인 품목이 있어 폐지할 수 없습니다.");
        }
        unit.changeActive(active);
        return toView(unit);
    }

    private static View toView(Unit unit) {
        return new View(String.valueOf(unit.getId()), unit.getName(), unit.isActive());
    }
}
