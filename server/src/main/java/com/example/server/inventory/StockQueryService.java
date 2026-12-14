package com.example.server.inventory;

import com.example.server.common.ListQuery;
import com.example.server.item.Item;
import com.example.server.item.ItemRepository;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 현재고와 입출고 이력 조회 */
@Service
@Transactional(readOnly = true)
public class StockQueryService {

    private static final List<String> SORT_KEYS = List.of("itemName", "lotNumber", "expiryDate", "quantity");
    private static final int EXPIRY_WARNING_DAYS = 90;
    private static final DateTimeFormatter OCCURRED_AT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final StockRepository stocks;
    private final StockMovementRepository movements;
    private final SafetyStockRepository safetyStocks;
    private final WarehouseRepository warehouses;
    private final StorageLocationRepository locations;
    private final ItemRepository items;

    StockQueryService(StockRepository stocks, StockMovementRepository movements, SafetyStockRepository safetyStocks,
            WarehouseRepository warehouses, StorageLocationRepository locations, ItemRepository items) {
        this.stocks = stocks;
        this.movements = movements;
        this.safetyStocks = safetyStocks;
        this.warehouses = warehouses;
        this.locations = locations;
        this.items = items;
    }

    /** 재고 줄은 많지 않아 읽어서 거른다. 수천 건을 넘기면 DB 질의로 바꾼다 */
    public ListQuery.Page<StockView> list(Map<String, String> params) {
        ListQuery query = ListQuery.of(params, SORT_KEYS);
        String item = keyword(params, "item");
        String lot = keyword(params, "lot");
        String warehouseName = keyword(params, "warehouse");
        boolean isExpiringOnly = "true".equals(params.get("expiring"));
        boolean isShortageOnly = "true".equals(params.get("shortage"));
        String expiryLimit = LocalDate.now().plusDays(EXPIRY_WARNING_DAYS).toString();

        List<StockView> rows = views().stream()
                .filter(row -> contains(row.itemName(), item) || contains(row.itemCode(), item))
                .filter(row -> contains(row.lotNumber(), lot) && contains(row.warehouseName(), warehouseName))
                .filter(row -> !isExpiringOnly || row.expiryDate().compareTo(expiryLimit) <= 0)
                .filter(row -> !isShortageOnly || row.safetyStock() != null && row.itemQuantity() < row.safetyStock())
                .toList();
        if (query.sort() != null) {
            Comparator<StockView> order = switch (query.sort()) {
                case "quantity" -> Comparator.comparingInt(StockView::quantity);
                case "lotNumber" -> Comparator.comparing(StockView::lotNumber, ListQuery::compareText);
                case "expiryDate" -> Comparator.comparing(StockView::expiryDate);
                default -> Comparator.comparing(StockView::itemName, ListQuery::compareText);
            };
            rows = rows.stream().sorted(query.isDescending() ? order.reversed() : order).toList();
        }
        return query.slice(rows);
    }

    /** 최근 것부터 */
    public ListQuery.Page<MovementView> movements(Map<String, String> params) {
        ListQuery query = ListQuery.of(params, List.of());
        var page = movements.findAll(PageRequest.of(query.page() - 1, query.size(), Sort.by(Sort.Direction.DESC, "id")));
        Map<Long, Item> itemById = itemsById();
        List<MovementView> rows = page.getContent().stream()
                .map(movement -> {
                    Item item = itemById.get(movement.getItemId());
                    return new MovementView(String.valueOf(movement.getId()), movement.getType(), item.getItemCode(),
                            item.getName(), movement.getLotNumber(), movement.getQuantity(),
                            OCCURRED_AT.format(movement.getOccurredAt()), movement.getActor(), movement.getReason(),
                            movement.getPartnerName());
                })
                .toList();
        return new ListQuery.Page<>(rows, page.getTotalElements());
    }

    private List<StockView> views() {
        List<Stock> all = stocks.findAll(Sort.by("id"));
        Map<Long, Item> itemById = itemsById();
        Map<Long, StorageLocation> locationById = locations.findAll().stream()
                .collect(Collectors.toMap(StorageLocation::getId, Function.identity()));
        Map<Long, Warehouse> warehouseById = warehouses.findAll().stream()
                .collect(Collectors.toMap(Warehouse::getId, Function.identity()));
        Map<Long, Integer> totals = all.stream()
                .collect(Collectors.groupingBy(Stock::getItemId, Collectors.summingInt(Stock::getQuantity)));
        Map<Long, Integer> safety = safetyStocks.findAll().stream()
                .collect(Collectors.toMap(SafetyStock::getItemId, SafetyStock::getQuantity));
        return all.stream()
                .map(stock -> {
                    Item item = itemById.get(stock.getItemId());
                    StorageLocation location = locationById.get(stock.getLocationId());
                    Warehouse warehouse = warehouseById.get(location.getWarehouseId());
                    return new StockView(String.valueOf(stock.getId()), String.valueOf(item.getId()), item.getItemCode(),
                            item.getName(), stock.getLotNumber(), stock.getExpiryDate().toString(),
                            String.valueOf(warehouse.getId()), warehouse.getName(), location.getName(), stock.getQuantity(),
                            totals.get(item.getId()), safety.get(item.getId()));
                })
                .toList();
    }

    private Map<Long, Item> itemsById() {
        return items.findAll().stream().collect(Collectors.toMap(Item::getId, Function.identity()));
    }

    private static String keyword(Map<String, String> params, String name) {
        return params.getOrDefault(name, "").strip().toLowerCase(Locale.ROOT);
    }

    private static boolean contains(String value, String keyword) {
        return value.toLowerCase(Locale.ROOT).contains(keyword);
    }
}
