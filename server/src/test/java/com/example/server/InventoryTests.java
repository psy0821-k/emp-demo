package com.example.server;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

class InventoryTests extends ApiTestBase {

    @Test
    void movesStockAndKeepsHistory() throws Exception {
        String token = adminToken();
        String itemId = newItem(token, "재고 시험 품목");
        create("/purchase-orders", token, Map.of("supplierName", "시험 거래처", "itemId", itemId, "quantity", 10))
                .andExpect(status().isNoContent());
        String orderId = json("/purchase-orders", token).get("items").get(0).get("id").asString();

        Map<String, Object> receive = receive(itemId, "LOT-A", 4);
        receive.put("orderId", orderId);
        create("/stock-movements", token, receive).andExpect(status().isNoContent());
        create("/purchase-orders/" + orderId + "/cancel", token, Map.of()).andExpect(status().isConflict());
        receive.put("quantity", 7);
        create("/stock-movements", token, receive).andExpect(status().isConflict());

        String stockId = stockOf(token, itemId).get("id").asString();
        create("/stock-movements", token, Map.of("type", "release", "stockId", stockId, "quantity", 5))
                .andExpect(status().isConflict());
        create("/stock-movements", token,
                Map.of("type", "transfer", "stockId", stockId, "quantity", 1, "warehouseId", "2", "locationId", "3"))
                .andExpect(status().isNoContent());
        create("/stock-movements", token,
                Map.of("type", "adjust", "stockId", stockId, "systemQuantity", 4, "actualQuantity", 2, "reason", "파손"))
                .andExpect(status().isConflict());
        create("/stock-movements", token,
                Map.of("type", "adjust", "stockId", stockId, "systemQuantity", 3, "actualQuantity", 2, "reason", "파손"))
                .andExpect(status().isNoContent());

        assertThat(stockOf(token, itemId).get("itemQuantity").asInt()).isEqualTo(3);
        read("/stock-movements?size=1", token).andExpect(jsonPath("$.items[0].type").value("adjust"))
                .andExpect(jsonPath("$.items[0].quantity").value(-1))
                .andExpect(jsonPath("$.items[0].actor").value("관리자"));

        // 쓸 수 있는 재고 3, 남은 발주 6이므로 안전재고 20에는 11이 모자란다
        update("/safety-stocks/" + itemId, token, Map.of("safetyStock", 20)).andExpect(status().isNoContent());
        read("/reorder-suggestions", token)
                .andExpect(jsonPath("$.items[?(@.itemId=='" + itemId + "')].suggestedQuantity").value(11));
    }

    @Test
    void managesWarehouses() throws Exception {
        String token = adminToken();
        read("/warehouses", token).andExpect(jsonPath("$[0].locations[1].condition").value("cold"));
        create("/warehouses", token, Map.of("code", "wh01", "name", "겹침")).andExpect(status().isConflict());
        create("/warehouses", token, Map.of("code", "WH09", "name", "새 창고")).andExpect(status().isCreated());
        read("/stocks?sort=quantity&dir=desc", token).andExpect(status().isOk());
        read("/stocks?sort=id", token).andExpect(status().isBadRequest());
    }

    /** 재고 5개를 1개씩 12번 동시에 내보내면 5번만 성공한다 */
    @Test
    void neverReleasesMoreThanStock() throws Exception {
        String token = adminToken();
        String itemId = newItem(token, "동시 출고 품목");
        create("/stock-movements", token, receive(itemId, "LOT-C", 5)).andExpect(status().isNoContent());
        Map<String, Object> release = Map.of("type", "release", "stockId", stockOf(token, itemId).get("id").asString(), "quantity", 1);

        try (var executor = Executors.newFixedThreadPool(6)) {
            List<Callable<Integer>> tasks = IntStream.range(0, 12)
                    .<Callable<Integer>>mapToObj(
                            index -> () -> create("/stock-movements", token, release).andReturn().getResponse().getStatus())
                    .toList();
            List<Integer> results = executor.invokeAll(tasks).stream().map(future -> future.resultNow()).toList();
            assertThat(results).filteredOn(code -> code == 204).hasSize(5);
        }
        assertThat(stockOf(token, itemId).get("quantity").asInt()).isZero();
    }

    private String newItem(String token, String name) throws Exception {
        Map<String, Object> item = Map.of("name", name, "type", "goods", "categoryId", "3", "unitId", "1", "buyPrice", 1,
                "sellPrice", 2, "stockManaged", true);
        return mapper.readTree(create("/items", token, item).andReturn().getResponse().getContentAsString()).get("id").asString();
    }

    private static Map<String, Object> receive(String itemId, String lotNumber, int quantity) {
        return new HashMap<>(Map.of("type", "receive", "itemId", itemId, "lotNumber", lotNumber, "quantity", quantity,
                "expiryDate", LocalDate.now().plusYears(1).toString(), "warehouseId", "1", "locationId", "1"));
    }

    private JsonNode json(String url, String token) throws Exception {
        return mapper.readTree(read(url, token).andReturn().getResponse().getContentAsString());
    }

    private JsonNode stockOf(String token, String itemId) throws Exception {
        for (JsonNode stock : json("/stocks?size=500", token).get("items")) {
            if (stock.get("itemId").asString().equals(itemId)) {
                return stock;
            }
        }
        throw new AssertionError("재고가 없습니다: " + itemId);
    }
}
