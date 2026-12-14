package com.example.server.partner;

public record PartnerView(String id, String partnerCode, boolean active, String name, boolean isSupplier, boolean isCustomer,
        String businessNumber, String representative, String businessType, String businessItem, String phone, String email,
        String address, String memo) {
}
