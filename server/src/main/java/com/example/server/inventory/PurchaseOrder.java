package com.example.server.inventory;

import com.example.server.common.ApiException;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import java.time.LocalDate;

@Entity
public class PurchaseOrder {

    static final String OPEN = "open";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String orderNumber;
    private String supplierName;
    private Long itemId;
    private int quantity;
    private int receivedQuantity;
    private LocalDate orderedAt;
    private String status = OPEN;

    protected PurchaseOrder() {
    }

    PurchaseOrder(String supplierName, Long itemId, int quantity) {
        this.supplierName = supplierName;
        this.itemId = itemId;
        this.quantity = quantity;
        this.orderedAt = LocalDate.now();
    }

    /** 발주 번호는 서버가 정한다 */
    void assignNumber() {
        this.orderNumber = "PO-%04d".formatted(id);
    }

    /** 하나도 받지 않은 발주만 취소할 수 있다 */
    void cancel() {
        if (!status.equals(OPEN) || receivedQuantity > 0) {
            throw ApiException.conflict("입고가 시작됐거나 끝난 발주는 취소할 수 없습니다.");
        }
        status = "cancelled";
    }

    /** 발주에 대한 입고. 품목이 같아야 하고 남은 수량을 넘을 수 없다 */
    void receive(Long receivedItemId, int count) {
        if (!status.equals(OPEN)) {
            throw ApiException.conflict("이미 끝났거나 취소한 발주입니다.");
        }
        if (!itemId.equals(receivedItemId)) {
            throw ApiException.badRequest("발주한 품목과 다릅니다.");
        }
        if (receivedQuantity + count > quantity) {
            throw ApiException.conflict("발주의 남은 수량보다 많이 받을 수 없습니다.");
        }
        receivedQuantity += count;
        if (receivedQuantity == quantity) {
            status = "done";
        }
    }

    int remainingQuantity() {
        return quantity - receivedQuantity;
    }

    Long getId() {
        return id;
    }

    String getOrderNumber() {
        return orderNumber;
    }

    String getSupplierName() {
        return supplierName;
    }

    Long getItemId() {
        return itemId;
    }

    int getQuantity() {
        return quantity;
    }

    int getReceivedQuantity() {
        return receivedQuantity;
    }

    LocalDate getOrderedAt() {
        return orderedAt;
    }

    String getStatus() {
        return status;
    }
}
