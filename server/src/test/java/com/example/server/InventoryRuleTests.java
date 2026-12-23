package com.example.server;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.JsonNode;

/** 유효기간, 제조번호, 이동, 실사 규칙 */
class InventoryRuleTests extends ApiTestBase {

    @Autowired
    private JdbcClient jdbc;

    @Test
    void refusesExpiredStockButReleasesTodaysExpiry() throws Exception {
        String token = adminToken();
        String expired = expiredStock(token, 3).get("id").asString();
        String today = newStock(token, LocalDate.now(), 3).get("id").asString();

        create("/stock-movements", token, Map.of("type", "release", "stockId", expired, "quantity", 1))
                .andExpect(status().isConflict());
        create("/stock-movements", token, Map.of("type", "release", "stockId", today, "quantity", 1))
                .andExpect(status().isNoContent());
    }

    @Test
    void refusesToReceiveExpiredStock() throws Exception {
        String token = adminToken();
        String itemId = newStock(token, LocalDate.now().plusYears(1), 3).get("itemId").asString();

        receive(token, itemId, LocalDate.now().minusDays(1), 1)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("유효기간이 지난 재고는 입고할 수 없습니다."));
    }

    @Test
    void movesExpiredStockForDisposal() throws Exception {
        String token = adminToken();
        String stockId = expiredStock(token, 3).get("id").asString();

        create("/stock-movements", token,
                Map.of("type", "transfer", "stockId", stockId, "quantity", 3, "warehouseId", "2", "locationId", "3"))
                .andExpect(status().isNoContent());
    }

    @Test
    void refusesSameLotWithDifferentExpiry() throws Exception {
        String token = adminToken();
        JsonNode stock = newStock(token, LocalDate.now().plusYears(1), 3);
        receive(token, stock.get("itemId").asString(), LocalDate.now().plusYears(2), 1).andExpect(status().isConflict());
    }

    @Test
    void keepsTotalQuantityOnTransfer() throws Exception {
        String token = adminToken();
        JsonNode stock = newStock(token, LocalDate.now().plusYears(1), 5);
        String stockId = stock.get("id").asString();

        create("/stock-movements", token,
                Map.of("type", "transfer", "stockId", stockId, "quantity", 2, "warehouseId", "1", "locationId", "1"))
                .andExpect(status().isBadRequest());
        create("/stock-movements", token,
                Map.of("type", "transfer", "stockId", stockId, "quantity", 2, "warehouseId", "2", "locationId", "3"))
                .andExpect(status().isNoContent());

        assertThat(stockOf(token, stock.get("itemId").asString()).get("itemQuantity").asInt()).isEqualTo(5);
    }

    @Test
    void issuesSuppliesFromEarliestExpiryAndSkipsExpired() throws Exception {
        String token = adminToken();
        JsonNode late = newStock(token, LocalDate.now().plusYears(2), 3);
        String itemId = late.get("itemId").asString();
        String expired = receiveLot(token, itemId, "LOT-X", LocalDate.now().plusYears(1), 3);
        expire(expired);
        String soon = receiveLot(token, itemId, "LOT-S", LocalDate.now().plusMonths(1), 3);

        create("/supplies", token, Map.of("departmentId", "3", "itemId", itemId, "quantity", 4))
                .andExpect(status().isNoContent());
        String requestId = mapper.readTree(read("/supplies", token).andReturn().getResponse().getContentAsString())
                .get("items").get(0).get("id").asString();
        create("/supplies/" + requestId + "/issue", token, Map.of()).andExpect(status().isNoContent());

        assertThat(quantityOf(soon)).isZero();
        assertThat(quantityOf(late.get("id").asString())).isEqualTo(2);
        assertThat(quantityOf(expired)).isEqualTo(3);
    }

    @Test
    void requiresReasonToAdjust() throws Exception {
        String token = adminToken();
        String stockId = newStock(token, LocalDate.now().plusYears(1), 3).get("id").asString();

        create("/stock-movements", token,
                Map.of("type", "adjust", "stockId", stockId, "systemQuantity", 3, "actualQuantity", 1, "reason", " "))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("차이가 나는 사유를 입력해 주세요."));
    }

    private ResultActions receive(String token, String itemId, LocalDate expiryDate, int quantity) throws Exception {
        return create("/stock-movements", token, Map.of("type", "receive", "itemId", itemId, "lotNumber", "LOT-R",
                "quantity", quantity, "expiryDate", expiryDate.toString(), "warehouseId", "1", "locationId", "1"));
    }

    /** 새 품목을 만들어 1번 위치에 입고한다 */
    private JsonNode newStock(String token, LocalDate expiryDate, int quantity) throws Exception {
        String name = "규칙 시험 " + UUID.randomUUID().toString().substring(0, 8);
        Map<String, Object> item = Map.of("name", name, "type", "goods", "categoryId", "3", "unitId", "1", "buyPrice", 1,
                "sellPrice", 2, "stockManaged", true);
        String itemId = mapper.readTree(create("/items", token, item).andReturn().getResponse().getContentAsString())
                .get("id").asString();
        receive(token, itemId, expiryDate, quantity).andExpect(status().isNoContent());
        return stockOf(token, itemId);
    }

    /** 만료 재고는 입고할 수 없으므로, 입고한 뒤 유효기간이 지난 것으로 바꾼다 */
    private JsonNode expiredStock(String token, int quantity) throws Exception {
        JsonNode stock = newStock(token, LocalDate.now().plusYears(1), quantity);
        expire(stock.get("id").asString());
        return stock;
    }

    /** 다른 제조번호를 입고하고 재고 id를 돌려준다 */
    private String receiveLot(String token, String itemId, String lotNumber, LocalDate expiryDate, int quantity)
            throws Exception {
        create("/stock-movements", token, Map.of("type", "receive", "itemId", itemId, "lotNumber", lotNumber,
                "quantity", quantity, "expiryDate", expiryDate.toString(), "warehouseId", "1", "locationId", "1"))
                .andExpect(status().isNoContent());
        return String.valueOf(jdbc.sql("select id from stock where item_id = ? and lot_number = ?")
                .params(Long.valueOf(itemId), lotNumber)
                .query(Long.class)
                .single());
    }

    private void expire(String stockId) {
        jdbc.sql("update stock set expiry_date = current_date - 1 where id = ?").param(Long.valueOf(stockId)).update();
    }

    private int quantityOf(String stockId) {
        return jdbc.sql("select quantity from stock where id = ?").param(Long.valueOf(stockId)).query(Integer.class).single();
    }

    private JsonNode stockOf(String token, String itemId) throws Exception {
        String body = read("/stocks?size=500", token).andReturn().getResponse().getContentAsString();
        for (JsonNode stock : mapper.readTree(body).get("items")) {
            if (stock.get("itemId").asString().equals(itemId)) {
                return stock;
            }
        }
        throw new AssertionError("재고가 없습니다: " + itemId);
    }
}
