package com.example.server;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** 결재 흐름의 거절 규칙 */
class ApprovalFlowTests extends ApiTestBase {

    @Test
    void requiresOneToThreeDistinctApprovers() throws Exception {
        String admin = adminToken();
        Member requester = newMember(admin, "ADMIN");
        String other = newMember(admin, "ADMIN").id();
        // 인원 제한만으로 거절되는지 보려면 네 명 모두 있는 계정이어야 한다
        List<String> four = List.of("1", other, newMember(admin, "ADMIN").id(), newMember(admin, "ADMIN").id());

        for (List<String> approvers : List.of(List.<String>of(), List.of(other, other), four)) {
            create("/approvals", requester.token(), document(approvers)).andExpect(status().isBadRequest());
        }
    }

    @Test
    void refusesToDecideFinishedDocumentAndHidesItFromOthers() throws Exception {
        String admin = adminToken();
        Member requester = newMember(admin, "ADMIN");
        Member stranger = newMember(admin, "ADMIN");
        create("/approvals", requester.token(), document(List.of("1"))).andExpect(status().isNoContent());
        String id = mapper.readTree(read("/approvals?box=mine", requester.token()).andReturn().getResponse().getContentAsString())
                .get("items").get(0).get("id").asString();

        read("/approvals/" + id, stranger.token()).andExpect(status().isNotFound());
        create("/approvals/" + id + "/decision", admin, Map.of("decision", "approve")).andExpect(status().isNoContent());
        create("/approvals/" + id + "/decision", admin, Map.of("decision", "approve")).andExpect(status().isConflict());
    }

    private static Map<String, Object> document(List<String> approverIds) {
        return Map.of("form", "general", "title", "제목", "content", "내용", "approverIds", approverIds);
    }
}
