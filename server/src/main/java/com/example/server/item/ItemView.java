package com.example.server.item;

/** 분류와 단위는 id와 함께 표시용 이름을 준다. 분류 이름은 상위 분류를 포함한다. 이미지는 아직 올릴 수 없어 null이다 */
public record ItemView(String id, String itemCode, boolean active, String name, String categoryId, String categoryName,
        String type, String spec, String unitId, String unitName, long buyPrice, long sellPrice, boolean stockManaged, String memo,
        String imageUrl) {
}
