package com.example.server;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;

/** 인사 발령, 자산, 설비보전, 계약, 문서함, 게시판, 비품 */
class OperationTests extends ApiTestBase {

    @Test
    void appliesAppointments() throws Exception {
        String token = adminToken();
        String employeeId = json(create("/employees", token,
                Map.of("name", "발령대상", "departmentId", "3", "positionId", "1", "joinedAt", "2025-01-02"))
                .andReturn().getResponse().getContentAsString()).get("id").asString();
        LocalDate today = LocalDate.now();

        create("/appointments", token, Map.of("employeeIds", List.of(employeeId), "date", today.toString()))
                .andExpect(status().isBadRequest());
        create("/appointments", token, Map.of("employeeIds", List.of(employeeId), "date", today.plusDays(10).toString(),
                "departmentId", "4", "positionId", "", "reason", "이동")).andExpect(status().isNoContent());
        read("/employees/" + employeeId, token).andExpect(jsonPath("$.departmentId").value("3"));
        create("/appointments", token, Map.of("employeeIds", List.of(employeeId), "date", today.toString(), "departmentId", "4"))
                .andExpect(status().isConflict());
        String scheduled = json("/appointments?employeeId=" + employeeId, token).get("items").get(0).get("id").asString();
        create("/appointments/" + scheduled + "/cancel", token, Map.of()).andExpect(status().isNoContent());

        create("/appointments", token, Map.of("employeeIds", List.of(employeeId), "date", today.toString(), "departmentId", "4"))
                .andExpect(status().isNoContent());
        read("/employees/" + employeeId, token).andExpect(jsonPath("$.departmentId").value("4"));
        read("/appointments?employeeId=" + employeeId, token).andExpect(jsonPath("$.items[0].status").value("applied"));
        read("/appointments/options", token).andExpect(jsonPath("$.positions").isNotEmpty());
    }

    @Test
    void tracksAssetsAndRepairs() throws Exception {
        String token = adminToken();
        Map<String, Object> asset = Map.of("name", "초음파 장비", "category", "medical", "status", "active", "departmentId", "3",
                "location", "1층");
        String id = json(create("/assets", token, asset).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).get("id").asString();
        update("/assets/" + id, token, Map.of("name", "초음파 장비", "category", "medical", "status", "active", "departmentId",
                "3", "location", "2층")).andExpect(status().isOk());
        read("/assets/" + id, token).andExpect(jsonPath("$.moves[0].to").value("재무팀 2층"))
                .andExpect(jsonPath("$.managerName").value(""));

        create("/maintenance/requests", token, Map.of("assetId", id, "symptom", "전원 불량")).andExpect(status().isNoContent());
        read("/assets/" + id, token).andExpect(jsonPath("$.status").value("broken"));
        String repairId = json("/maintenance/requests", token).get("items").get(0).get("id").asString();
        create("/maintenance/requests/" + repairId + "/complete", token, Map.of("result", "수리"))
                .andExpect(status().isConflict());
        // 담당자로 고를 직원이 있어야 한다(다른 테스트가 만든 직원에 기대지 않는다)
        create("/employees", token, Map.of("name", "보전담당", "departmentId", "3", "positionId", "1", "joinedAt", "2025-01-02"))
                .andExpect(status().isCreated());
        String workerId = json("/maintenance/options", token).get("employees").get(0).get("id").asString();
        create("/maintenance/requests/" + repairId + "/assign", token,
                Map.of("workerId", workerId, "dueDate", "2027-01-05")).andExpect(status().isNoContent());
        create("/maintenance/requests/" + repairId + "/complete", token, Map.of("result", "수리"))
                .andExpect(status().isNoContent());
        read("/assets/" + id, token).andExpect(jsonPath("$.status").value("active"));

        create("/maintenance/plans", token, Map.of("assetId", id, "title", "월 점검", "intervalMonths", 1, "nextDate", "2020-01-31"))
                .andExpect(status().isNoContent());
        String planId = json("/maintenance/plans", token).get("items").get(0).get("id").asString();
        read("/maintenance/plans", token).andExpect(jsonPath("$.items[0].isOverdue").value(true));
        create("/maintenance/plans/" + planId + "/complete", token, Map.of("note", "이상 없음")).andExpect(status().isNoContent());
        read("/maintenance/plans", token).andExpect(jsonPath("$.items[0].logs.length()").value(1));
        mvc.perform(delete("/maintenance/plans/" + planId).header("Authorization", token)).andExpect(status().isNoContent());

        String auditId = json(create("/asset-audits", token, Map.of("title", "연말 실사")).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).get("id").asString();
        create("/asset-audits", token, Map.of("title", "중복")).andExpect(status().isConflict());
        create("/asset-audits/" + auditId + "/entries", token, Map.of("assetId", id, "result", "lost"))
                .andExpect(status().isOk());
        create("/asset-audits/" + auditId + "/close", token, Map.of()).andExpect(status().isOk());
        read("/assets?status=lost", token).andExpect(jsonPath("$.items[?(@.id=='" + id + "')]").isNotEmpty());
    }

    @Test
    void managesContractsDocumentsAndPosts() throws Exception {
        String token = adminToken();
        String partnerId = json("/contracts/options", token).get("partners").get(0).get("id").asString();
        LocalDate today = LocalDate.now();
        create("/contracts", token, Map.of("title", "유지 계약", "partnerId", partnerId, "startDate", today.minusDays(5).toString(),
                "endDate", today.plusDays(20).toString(), "amount", 1000)).andExpect(status().isNoContent());
        String contractId = json("/contracts", token).get("items").get(0).get("id").asString();
        read("/contracts/" + contractId, token).andExpect(jsonPath("$.status").value("expiring"));
        read("/contracts/" + contractId + "/attachment", token).andExpect(status().isNotFound());
        update("/contracts/" + contractId + "/attachment", token, Map.of("fileName", "a.txt", "dataUrl", "data:text/plain;base64,YQ=="))
                .andExpect(status().isNoContent());
        create("/contracts/" + contractId + "/renew", token, Map.of("endDate", today.plusDays(400).toString(), "amount", 2000))
                .andExpect(status().isNoContent());
        read("/contracts/" + contractId, token).andExpect(jsonPath("$.history[0].amount").value(1000))
                .andExpect(jsonPath("$.fileName").value("a.txt"));
        create("/contracts/" + contractId + "/terminate", token, Map.of()).andExpect(status().isNoContent());
        create("/contracts/" + contractId + "/terminate", token, Map.of()).andExpect(status().isConflict());

        create("/documents", token, Map.of("title", "규정", "fileName", "a.exe", "dataUrl", "data:;base64,YQ=="))
                .andExpect(status().isBadRequest());
        create("/documents", token, Map.of("title", "취업 규정", "category", "인사", "fileName", "a.txt", "dataUrl",
                "data:text/plain;base64,YQ==")).andExpect(status().isNoContent());
        String documentId = json("/documents?q=취업", token).get("items").get(0).get("id").asString();
        create("/documents/" + documentId + "/versions", token, Map.of("fileName", "b.txt", "dataUrl", "data:text/plain;base64,Yg=="))
                .andExpect(status().isNoContent());
        read("/documents?q=취업", token).andExpect(jsonPath("$.items[0].latestVersion").value(2));
        read("/documents/" + documentId + "/versions/1", token).andExpect(jsonPath("$.fileName").value("a.txt"));

        create("/board", token, Map.of("title", "공지", "body", "내용")).andExpect(status().isNoContent());
        String postId = json("/board?keyword=공지", token).get("items").get(0).get("id").asString();
        create("/board/" + postId + "/pin", token, Map.of("pinned", true)).andExpect(status().isNoContent());
        create("/board/" + postId + "/comments", token, Map.of("body", "댓글")).andExpect(status().isNoContent());
        String commentId = json("/board/" + postId, token).get("comments").get(0).get("id").asString();
        mvc.perform(delete("/board/" + postId + "/comments/" + commentId).header("Authorization", token))
                .andExpect(status().isNoContent());
        mvc.perform(delete("/board/" + postId).header("Authorization", token)).andExpect(status().isNoContent());
        read("/board/" + postId, token).andExpect(status().isNotFound());
    }

    @Test
    void issuesSupplies() throws Exception {
        String token = adminToken();
        JsonNode item = null;
        for (JsonNode candidate : json("/supplies/options", token).get("items")) {
            if (candidate.get("available").asInt() > 0) {
                item = candidate;
                break;
            }
        }
        String itemId = item.get("id").asString();
        int available = item.get("available").asInt();

        create("/supplies", token, Map.of("departmentId", "3", "itemId", itemId, "quantity", available + 1))
                .andExpect(status().isNoContent());
        String tooMuch = json("/supplies", token).get("items").get(0).get("id").asString();
        create("/supplies/" + tooMuch + "/issue", token, Map.of()).andExpect(status().isConflict());
        create("/supplies/" + tooMuch + "/reject", token, Map.of("reason", "재고 부족")).andExpect(status().isNoContent());

        create("/supplies", token, Map.of("departmentId", "3", "itemId", itemId, "quantity", 1)).andExpect(status().isNoContent());
        String one = json("/supplies", token).get("items").get(0).get("id").asString();
        create("/supplies/" + one + "/issue", token, Map.of()).andExpect(status().isNoContent());
        create("/supplies/" + one + "/issue", token, Map.of()).andExpect(status().isConflict());
        // 다른 테스트의 지급 내역도 함께 오므로 품목으로 고른다
        read("/supplies/usage", token)
                .andExpect(jsonPath("$.items[?(@.itemName=='" + item.get("name").asString() + "')].quantity").value(1));
    }

    private JsonNode json(String url, String token) throws Exception {
        return json(read(url, token).andReturn().getResponse().getContentAsString());
    }

    private JsonNode json(String body) {
        return mapper.readTree(body);
    }
}
