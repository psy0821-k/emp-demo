package com.example.server.item;

/** 검증을 마친 등록, 수정 값 */
record ItemInput(String name, Long categoryId, String type, String spec, Long unitId, long buyPrice, long sellPrice,
        boolean stockManaged, String memo) {
}
