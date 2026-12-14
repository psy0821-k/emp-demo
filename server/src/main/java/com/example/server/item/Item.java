package com.example.server.item;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String itemCode;
    private boolean active = true;
    private String name;
    private Long categoryId;
    private String type;
    private String spec;
    private Long unitId;
    private long buyPrice;
    private long sellPrice;
    private boolean stockManaged;
    private String memo;

    protected Item() {
    }

    static Item register(ItemInput input) {
        Item item = new Item();
        item.apply(input);
        return item;
    }

    void apply(ItemInput input) {
        this.name = input.name();
        this.categoryId = input.categoryId();
        this.type = input.type();
        this.spec = input.spec();
        this.unitId = input.unitId();
        this.buyPrice = input.buyPrice();
        this.sellPrice = input.sellPrice();
        this.stockManaged = input.stockManaged();
        this.memo = input.memo();
    }

    /** 품목 코드는 서버가 정한다 */
    void assignCode() {
        this.itemCode = "I-%04d".formatted(id);
    }

    public Long getId() {
        return id;
    }

    public String getItemCode() {
        return itemCode;
    }

    public String getName() {
        return name;
    }

    public Long getUnitId() {
        return unitId;
    }

    public boolean isActive() {
        return active;
    }

    public boolean isStockManaged() {
        return stockManaged;
    }

    Long getCategoryId() {
        return categoryId;
    }

    void changeActive(boolean active) {
        this.active = active;
    }

    ItemView toView(String categoryName, String unitName) {
        return new ItemView(String.valueOf(id), itemCode, active, name, String.valueOf(categoryId), categoryName, type, spec,
                String.valueOf(unitId), unitName, buyPrice, sellPrice, stockManaged, memo, null);
    }
}
