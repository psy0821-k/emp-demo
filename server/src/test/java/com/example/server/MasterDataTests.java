package com.example.server;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.Test;

class MasterDataTests extends ApiTestBase {

    @Test
    void managesPartners() throws Exception {
        String token = adminToken();
        read("/partners?q=한빛", token).andExpect(jsonPath("$.totalCount").value(1))
                .andExpect(jsonPath("$.items[0].isSupplier").value(true));
        read("/partners?sort=name&dir=asc&size=1", token).andExpect(jsonPath("$.items.length()").value(1));
        read("/partners?sort=memo", token).andExpect(status().isBadRequest());

        create("/partners", token, Map.of("name", "", "businessNumber", "123")).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.isSupplier").exists())
                .andExpect(jsonPath("$.fieldErrors.businessNumber").exists());
        // 1234567891은 예시 거래처의 번호다
        String taken = mapper.readTree(read("/partners/1", token).andReturn().getResponse().getContentAsString())
                .get("businessNumber").asString();
        create("/partners", token, Map.of("name", "겹침", "isCustomer", true, "businessNumber", taken))
                .andExpect(status().isConflict());
        create("/partners", token, Map.of("name", "새거래처", "isCustomer", true)).andExpect(status().isCreated())
                .andExpect(jsonPath("$.partnerCode").value("P-0016"));

        update("/partners/16/active", token, Map.of("active", false)).andExpect(jsonPath("$.active").value(false));
        update("/partners/16", token, Map.of("name", "수정", "isCustomer", true)).andExpect(status().isConflict());
    }

    @Test
    void managesItemsCategoriesAndUnits() throws Exception {
        String token = adminToken();
        read("/items/1", token).andExpect(jsonPath("$.categoryName").value("전자부품 > 반도체 > 메모리"))
                .andExpect(jsonPath("$.unitName").value("개"));

        Map<String, Object> item = Map.of("name", "시험 품목", "type", "goods", "categoryId", "3", "unitId", "1", "buyPrice", 10,
                "sellPrice", 20, "stockManaged", true);
        String itemId = mapper.readTree(create("/items", token, item).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).get("id").asString();
        Map<String, Object> negative = new HashMap<>(item);
        negative.put("buyPrice", -1);
        update("/items/" + itemId, token, negative).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.buyPrice").exists());

        update("/item-categories/3/active", token, Map.of("active", false)).andExpect(status().isConflict());
        update("/units/1/active", token, Map.of("active", false)).andExpect(status().isConflict());
        create("/units", token, Map.of("name", "개")).andExpect(status().isConflict());

        // 자기 하위로는 옮길 수 없고, 다른 부모의 맨 앞으로는 옮길 수 있다
        update("/item-categories/1/move", token, Map.of("parentId", "3", "index", 0)).andExpect(status().isConflict());
        update("/item-categories/13/move", token, Map.of("parentId", "1", "index", 0)).andExpect(status().isNoContent());
        read("/item-categories", token).andExpect(jsonPath("$[1].name").value("사무용품"))
                .andExpect(jsonPath("$[1].parentId").value("1"));
    }
}
