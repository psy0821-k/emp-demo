package com.example.server.inventory;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.item.Item;
import com.example.server.item.ItemRepository;
import com.example.server.partner.Partner;
import com.example.server.partner.PartnerRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 입고, 출고, 이동, 실사 조정. 재고 변경과 이력 기록을 한 트랜잭션으로 처리한다 */
@Service
@Transactional
public class StockMovementService {

    private static final int MAX_QUANTITY = 1_000_000;
    private static final int REASON_MAX_LENGTH = 200;

    private final StockRepository stocks;
    private final StockMovementRepository movements;
    private final WarehouseRepository warehouses;
    private final StorageLocationRepository locations;
    private final PurchaseOrderRepository orders;
    private final ItemRepository items;
    private final PartnerRepository partners;

    StockMovementService(StockRepository stocks, StockMovementRepository movements, WarehouseRepository warehouses,
            StorageLocationRepository locations, PurchaseOrderRepository orders, ItemRepository items,
            PartnerRepository partners) {
        this.stocks = stocks;
        this.movements = movements;
        this.warehouses = warehouses;
        this.locations = locations;
        this.orders = orders;
        this.items = items;
        this.partners = partners;
    }

    /** 같은 품목, 제조번호, 위치의 재고가 있으면 수량을 더한다 */
    void receive(Map<String, Object> body, String actor) {
        stocks.lockForUpdate();
        Item item = Inputs.id(Inputs.text(body, "itemId"))
                .flatMap(items::findById)
                .filter(Item::isActive)
                .orElseThrow(() -> ApiException.badRequest("사용 중인 품목을 골라 주세요."));
        String lotNumber = Inputs.text(body, "lotNumber");
        if (!lotNumber.matches("[A-Za-z0-9._-]{1,30}")) {
            throw ApiException.badRequest("제조번호를 확인해 주세요.");
        }
        int quantity = quantity(body, "quantity", 1, "수량을 확인해 주세요.");
        LocalDate expiryDate = Inputs.date(Inputs.text(body, "expiryDate"))
                .orElseThrow(() -> ApiException.badRequest("유효기간을 확인해 주세요."));
        if (expiryDate.isBefore(LocalDate.now())) {
            throw ApiException.badRequest("유효기간이 지난 재고는 입고할 수 없습니다.");
        }
        String manufactureDate = Inputs.text(body, "manufactureDate");
        if (!manufactureDate.isEmpty() && Inputs.date(manufactureDate).filter(expiryDate::isAfter).isEmpty()) {
            throw ApiException.badRequest("제조일자를 확인해 주세요. 유효기간은 제조일자보다 늦어야 합니다.");
        }
        StorageLocation location = activeLocation(body);
        String partnerName = partnerName(body);

        Stock stock = stocks.findByItemIdAndLotNumberAndLocationId(item.getId(), lotNumber, location.getId()).orElse(null);
        if (stock == null) {
            stock = stocks.save(new Stock(item.getId(), lotNumber, expiryDate, location.getId(), quantity));
        } else {
            requireSameExpiry(stock, expiryDate);
            stock.changeQuantity(stock.getQuantity() + quantity);
        }
        if (body.get("orderId") instanceof String orderId) {
            Inputs.id(orderId)
                    .flatMap(orders::findById)
                    .orElseThrow(() -> ApiException.notFound("발주를 찾을 수 없습니다."))
                    .receive(item.getId(), quantity);
        }
        writeHistory("receive", stock, quantity, actor, reason(body), partnerName);
    }

    void release(Map<String, Object> body, String actor) {
        stocks.lockForUpdate();
        Stock stock = find(body);
        int quantity = outgoingQuantity(stock, body);
        if (stock.getExpiryDate().isBefore(LocalDate.now())) {
            throw ApiException.conflict("유효기간이 지난 재고는 출고할 수 없습니다.");
        }
        String partnerName = partnerName(body);
        stock.changeQuantity(stock.getQuantity() - quantity);
        writeHistory("release", stock, quantity, actor, reason(body), partnerName);
    }

    /** 부서 공급에 쓸 수 있는 수량. 유효기간이 지난 것은 뺀다 */
    @Transactional(readOnly = true)
    public int availableQuantity(Long itemId) {
        return usableStocks(itemId).stream().mapToInt(Stock::getQuantity).sum();
    }

    /** 유효기간이 먼저 끝나는 재고부터 출고한다. 모자라면 아무것도 바꾸지 않는다 */
    public void issue(Long itemId, String itemName, int quantity, String actor, String reason) {
        stocks.lockForUpdate();
        int shortage = quantity - availableQuantity(itemId);
        if (shortage > 0) {
            throw ApiException.conflict(itemName + " 재고가 " + shortage + "개 부족합니다.");
        }
        int remaining = quantity;
        for (Stock stock : usableStocks(itemId)) {
            if (remaining == 0) {
                break;
            }
            int taken = Math.min(remaining, stock.getQuantity());
            stock.changeQuantity(stock.getQuantity() - taken);
            writeHistory("release", stock, taken, actor, reason, null);
            remaining -= taken;
        }
    }

    private List<Stock> usableStocks(Long itemId) {
        return stocks.findByItemIdAndQuantityGreaterThanAndExpiryDateGreaterThanEqualOrderByExpiryDateAscIdAsc(itemId, 0,
                LocalDate.now());
    }

    /** 같은 제조번호를 다른 위치로 옮긴다. 도착지에 같은 재고가 있으면 더한다 */
    void transfer(Map<String, Object> body, String actor) {
        stocks.lockForUpdate();
        Stock stock = find(body);
        int quantity = outgoingQuantity(stock, body);
        StorageLocation location = activeLocation(body);
        if (location.getId().equals(stock.getLocationId())) {
            throw ApiException.badRequest("지금과 다른 위치를 골라 주세요.");
        }
        Stock target = stocks.findByItemIdAndLotNumberAndLocationId(stock.getItemId(), stock.getLotNumber(), location.getId())
                .orElse(null);
        if (target == null) {
            stocks.save(new Stock(stock.getItemId(), stock.getLotNumber(), stock.getExpiryDate(), location.getId(), quantity));
        } else {
            requireSameExpiry(target, stock.getExpiryDate());
            target.changeQuantity(target.getQuantity() + quantity);
        }
        stock.changeQuantity(stock.getQuantity() - quantity);
        writeHistory("transfer", stock, quantity, actor, reason(body), null);
    }

    /** 화면이 보던 수량과 지금 수량이 다르면 거절하고, 같으면 실제 수량으로 맞춘 뒤 차이를 남긴다 */
    void adjust(Map<String, Object> body, String actor) {
        stocks.lockForUpdate();
        Stock stock = find(body);
        int actual = quantity(body, "actualQuantity", 0, "실제 수량을 확인해 주세요.");
        if (!Inputs.integer(body.get("systemQuantity"), 0, Integer.MAX_VALUE).equals(Optional.of(stock.getQuantity()))) {
            throw ApiException.conflict("그 사이 재고가 바뀌었습니다. 다시 확인해 주세요.");
        }
        if (actual == stock.getQuantity()) {
            throw ApiException.badRequest("시스템 수량과 같아 반영할 것이 없습니다.");
        }
        String reason = reason(body);
        if (reason.isEmpty()) {
            throw ApiException.badRequest("차이가 나는 사유를 입력해 주세요.");
        }
        int difference = actual - stock.getQuantity();
        stock.changeQuantity(actual);
        writeHistory("adjust", stock, difference, actor, reason, null);
    }

    private void writeHistory(String type, Stock stock, int quantity, String actor, String reason, String partnerName) {
        movements.save(new StockMovement(type, stock, quantity, actor, reason, partnerName));
    }

    private Stock find(Map<String, Object> body) {
        return Inputs.id(Inputs.text(body, "stockId"))
                .flatMap(stocks::findById)
                .orElseThrow(() -> ApiException.notFound("재고를 찾을 수 없습니다."));
    }

    /** 남은 재고보다 많이 뺄 수 없다 */
    private static int outgoingQuantity(Stock stock, Map<String, Object> body) {
        int quantity = quantity(body, "quantity", 1, "수량을 확인해 주세요.");
        if (quantity > stock.getQuantity()) {
            throw ApiException.conflict("남은 재고보다 많이 처리할 수 없습니다.");
        }
        return quantity;
    }

    private StorageLocation activeLocation(Map<String, Object> body) {
        Warehouse warehouse = Inputs.id(Inputs.text(body, "warehouseId")).flatMap(warehouses::findById).orElse(null);
        return Inputs.id(Inputs.text(body, "locationId"))
                .flatMap(locations::findById)
                .filter(location -> warehouse != null && warehouse.isActive() && location.isActive()
                        && location.getWarehouseId().equals(warehouse.getId()))
                .orElseThrow(() -> ApiException.badRequest("사용 중인 창고와 위치를 골라 주세요."));
    }

    /** 거래처를 고르지 않았으면 null이다 */
    private String partnerName(Map<String, Object> body) {
        String partnerId = Inputs.text(body, "partnerId");
        if (partnerId.isEmpty()) {
            return null;
        }
        return Inputs.id(partnerId)
                .flatMap(partners::findById)
                .filter(Partner::isActive)
                .map(Partner::getName)
                .orElseThrow(() -> ApiException.badRequest("거래처를 찾을 수 없습니다."));
    }

    private static void requireSameExpiry(Stock stock, LocalDate expiryDate) {
        if (!stock.getExpiryDate().equals(expiryDate)) {
            throw ApiException.conflict("같은 제조번호의 유효기간이 다릅니다.");
        }
    }

    private static int quantity(Map<String, Object> body, String key, int min, String message) {
        return Inputs.integer(body.get(key), min, MAX_QUANTITY).orElseThrow(() -> ApiException.badRequest(message));
    }

    private static String reason(Map<String, Object> body) {
        return Inputs.limit(Inputs.text(body, "reason"), REASON_MAX_LENGTH);
    }
}
