package com.example.server.inventory;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import com.example.server.item.Item;
import com.example.server.item.ItemRepository;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 안전재고, 발주 제안, 발주 */
@Service
@Transactional
public class PlanningService {

    private static final int MAX_QUANTITY = 1_000_000;

    private final StockRepository stocks;
    private final SafetyStockRepository safetyStocks;
    private final PurchaseOrderRepository orders;
    private final ItemRepository items;

    PlanningService(StockRepository stocks, SafetyStockRepository safetyStocks, PurchaseOrderRepository orders,
            ItemRepository items) {
        this.stocks = stocks;
        this.safetyStocks = safetyStocks;
        this.orders = orders;
        this.items = items;
    }

    /** null이면 해제한다 */
    void setSafetyStock(String itemId, Map<String, Object> body) {
        Item item = Inputs.id(itemId)
                .flatMap(items::findById)
                .orElseThrow(() -> ApiException.notFound("품목을 찾을 수 없습니다."));
        Object value = body.get("safetyStock");
        if (value == null && body.containsKey("safetyStock")) {
            safetyStocks.findById(item.getId()).ifPresent(safetyStocks::delete);
            return;
        }
        int quantity = Inputs.integer(value, 0, MAX_QUANTITY)
                .orElseThrow(() -> ApiException.badRequest("안전재고를 확인해 주세요."));
        safetyStocks.save(new SafetyStock(item.getId(), quantity));
    }

    /**
     * 안전재고에 못 미치는 품목과 발주할 수량(많이 모자란 것부터).
     * 제안 수량은 안전재고에서 쓸 수 있는 재고(유효기간이 지나지 않은 것)와 아직 안 들어온 발주 수량을 뺀 값이다.
     */
    @Transactional(readOnly = true)
    public ListQuery.Page<ReorderSuggestion> suggestions() {
        LocalDate today = LocalDate.now();
        Map<Long, Integer> available = stocks.findAll().stream()
                .filter(stock -> !stock.getExpiryDate().isBefore(today))
                .collect(Collectors.groupingBy(Stock::getItemId, Collectors.summingInt(Stock::getQuantity)));
        Map<Long, Integer> pending = orders.findAll().stream()
                .filter(order -> order.getStatus().equals(PurchaseOrder.OPEN))
                .collect(Collectors.groupingBy(PurchaseOrder::getItemId, Collectors.summingInt(PurchaseOrder::remainingQuantity)));
        Map<Long, Integer> safety = safetyStocks.findAll().stream()
                .collect(Collectors.toMap(SafetyStock::getItemId, SafetyStock::getQuantity));
        List<ReorderSuggestion> rows = items.findAll(Sort.by("id")).stream()
                .filter(item -> item.isActive() && safety.containsKey(item.getId()))
                .map(item -> {
                    int safetyStock = safety.get(item.getId());
                    int availableQuantity = available.getOrDefault(item.getId(), 0);
                    int pendingQuantity = pending.getOrDefault(item.getId(), 0);
                    return new ReorderSuggestion(String.valueOf(item.getId()), item.getItemCode(), item.getName(), safetyStock,
                            availableQuantity, pendingQuantity, safetyStock - availableQuantity - pendingQuantity);
                })
                .filter(row -> row.suggestedQuantity() > 0)
                .sorted(Comparator.comparingInt(ReorderSuggestion::suggestedQuantity).reversed())
                .toList();
        return new ListQuery.Page<>(rows, rows.size());
    }

    /** 최근 것부터. 품목 이름은 지금 값을 쓴다 */
    @Transactional(readOnly = true)
    public ListQuery.Page<PurchaseOrderView> orders() {
        Map<Long, Item> itemById = items.findAll().stream().collect(Collectors.toMap(Item::getId, Function.identity()));
        List<PurchaseOrderView> rows = orders.findAll(Sort.by(Sort.Direction.DESC, "id")).stream()
                .map(order -> {
                    Item item = itemById.get(order.getItemId());
                    return new PurchaseOrderView(String.valueOf(order.getId()), order.getOrderNumber(), order.getSupplierName(),
                            String.valueOf(item.getId()), item.getItemCode(), item.getName(), order.getQuantity(),
                            order.getReceivedQuantity(), order.getOrderedAt().toString(), order.getStatus());
                })
                .toList();
        return new ListQuery.Page<>(rows, rows.size());
    }

    void createOrder(Map<String, Object> body) {
        String supplierName = Inputs.text(body, "supplierName");
        if (supplierName.isEmpty() || Inputs.length(supplierName) > 50) {
            throw ApiException.badRequest("거래처 이름을 확인해 주세요.");
        }
        Item item = Inputs.id(Inputs.text(body, "itemId"))
                .flatMap(items::findById)
                .filter(Item::isActive)
                .orElseThrow(() -> ApiException.badRequest("사용 중인 품목을 골라 주세요."));
        int quantity = Inputs.integer(body.get("quantity"), 1, MAX_QUANTITY)
                .orElseThrow(() -> ApiException.badRequest("수량을 확인해 주세요."));
        orders.save(new PurchaseOrder(supplierName, item.getId(), quantity)).assignNumber();
    }

    void cancelOrder(String id) {
        // 입고와 같은 잠금을 써서 입고 중인 발주를 취소하지 않게 한다
        stocks.lockForUpdate();
        Inputs.id(id)
                .flatMap(orders::findById)
                .orElseThrow(() -> ApiException.notFound("발주를 찾을 수 없습니다."))
                .cancel();
    }
}
