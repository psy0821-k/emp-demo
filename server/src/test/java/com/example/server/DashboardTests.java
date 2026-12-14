package com.example.server;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

import java.util.Map;
import org.junit.jupiter.api.Test;

/** 통합검색, 대시보드 */
class DashboardTests extends ApiTestBase {

    @Test
    void searchesAndSummarizes() throws Exception {
        String token = adminToken();
        create("/assets", token, Map.of("name", "검색대상장비", "category", "it", "status", "broken", "departmentId", "3"));

        read("/search?q=검색대상", token).andExpect(jsonPath("$.items[0].type").value("asset"))
                .andExpect(jsonPath("$.totalCount").value(1));
        read("/search?q=", token).andExpect(jsonPath("$.totalCount").value(0));
        read("/dashboard/cards", token).andExpect(jsonPath("$.items.length()").value(7))
                .andExpect(jsonPath("$.items[?(@.id=='brokenAsset')].count").isNotEmpty());
        read("/dashboard/hr", token).andExpect(jsonPath("$.trend.labels").isNotEmpty())
                .andExpect(jsonPath("$.headcountByDepartment").isNotEmpty());
    }
}
