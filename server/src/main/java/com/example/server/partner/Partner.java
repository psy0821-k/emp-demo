package com.example.server.partner;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Partner {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String partnerCode;
    private boolean active = true;
    private String name;
    @Column(name = "is_supplier")
    private boolean supplier;
    @Column(name = "is_customer")
    private boolean customer;
    private String businessNumber;
    private String representative;
    private String businessType;
    private String businessItem;
    private String phone;
    private String email;
    private String address;
    private String memo;

    protected Partner() {
    }

    static Partner register(PartnerInput input) {
        Partner partner = new Partner();
        partner.apply(input);
        return partner;
    }

    void apply(PartnerInput input) {
        this.name = input.name();
        this.supplier = input.isSupplier();
        this.customer = input.isCustomer();
        this.businessNumber = input.businessNumber();
        this.representative = input.representative();
        this.businessType = input.businessType();
        this.businessItem = input.businessItem();
        this.phone = input.phone();
        this.email = input.email();
        this.address = input.address();
        this.memo = input.memo();
    }

    /** 거래처 코드는 서버가 정한다 */
    void assignCode() {
        this.partnerCode = "P-%04d".formatted(id);
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public boolean isActive() {
        return active;
    }

    public boolean isSupplier() {
        return supplier;
    }

    void changeActive(boolean active) {
        this.active = active;
    }

    PartnerView toView() {
        return new PartnerView(String.valueOf(id), partnerCode, active, name, supplier, customer, businessNumber, representative,
                businessType, businessItem, phone, email, address, memo);
    }
}
