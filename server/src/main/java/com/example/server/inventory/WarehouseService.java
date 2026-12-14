package com.example.server.inventory;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class WarehouseService {

    private static final List<String> CONDITIONS = List.of("ambient", "cold", "frozen");

    private final WarehouseRepository warehouses;
    private final StorageLocationRepository locations;

    WarehouseService(WarehouseRepository warehouses, StorageLocationRepository locations) {
        this.warehouses = warehouses;
        this.locations = locations;
    }

    @Transactional(readOnly = true)
    public List<WarehouseView> list() {
        Map<Long, List<StorageLocation>> byWarehouse = allLocations().stream()
                .collect(Collectors.groupingBy(StorageLocation::getWarehouseId));
        return warehouses.findAll(Sort.by("id")).stream()
                .map(warehouse -> view(warehouse, byWarehouse.getOrDefault(warehouse.getId(), List.of())))
                .toList();
    }

    WarehouseView create(Map<String, Object> body) {
        String code = Inputs.text(body, "code");
        String name = Inputs.text(body, "name");
        if (!code.matches("[A-Za-z0-9_-]{1,20}") || name.isEmpty() || Inputs.length(name) > 50) {
            throw ApiException.badRequest("창고 코드와 이름을 확인해 주세요.");
        }
        if (warehouses.existsByCodeIgnoreCase(code)) {
            throw ApiException.conflict("이미 있는 창고 코드입니다.");
        }
        return view(warehouses.save(new Warehouse(code, name)), List.of());
    }

    WarehouseView setActive(String id, Map<String, Object> body) {
        Warehouse warehouse = find(id);
        if (!(body.get("active") instanceof Boolean active)) {
            throw ApiException.badRequest("사용 여부를 확인해 주세요.");
        }
        warehouse.changeActive(active);
        return view(warehouse);
    }

    WarehouseView addLocation(String warehouseId, Map<String, Object> body) {
        Warehouse warehouse = find(warehouseId);
        if (!warehouse.isActive()) {
            throw ApiException.conflict("폐지한 창고에는 위치를 추가할 수 없습니다.");
        }
        String name = Inputs.text(body, "name");
        String condition = body.get("condition") instanceof String value ? value : "";
        if (name.isEmpty() || Inputs.length(name) > 30 || !CONDITIONS.contains(condition)) {
            throw ApiException.badRequest("위치 이름과 보관 조건을 확인해 주세요.");
        }
        locations.save(new StorageLocation(warehouse.getId(), name, condition));
        return view(warehouse);
    }

    private Warehouse find(String id) {
        return Inputs.id(id)
                .flatMap(warehouses::findById)
                .orElseThrow(() -> ApiException.notFound("창고를 찾을 수 없습니다."));
    }

    private List<StorageLocation> allLocations() {
        return locations.findAll(Sort.by("id"));
    }

    private WarehouseView view(Warehouse warehouse) {
        return view(warehouse, allLocations().stream()
                .filter(location -> location.getWarehouseId().equals(warehouse.getId()))
                .toList());
    }

    private static WarehouseView view(Warehouse warehouse, List<StorageLocation> owned) {
        return new WarehouseView(String.valueOf(warehouse.getId()), warehouse.getCode(), warehouse.getName(), warehouse.isActive(),
                owned.stream()
                        .map(location -> new WarehouseView.Location(String.valueOf(location.getId()), location.getName(),
                                location.getCondition(), location.isActive()))
                        .toList());
    }
}
