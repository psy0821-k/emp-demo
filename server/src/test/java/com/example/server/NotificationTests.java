package com.example.server;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MvcResult;

/** 결재 실시간 알림(SSE) */
class NotificationTests extends ApiTestBase {

    @Test
    void notifiesEachApproverInTurnAndTheRequesterAtTheEnd() throws Exception {
        String admin = adminToken();
        Member requester = newMember(admin, "ADMIN");
        Member first = newMember(admin, "ADMIN");
        Member second = newMember(admin, "ADMIN");
        MvcResult requesterStream = connect(requester);
        MvcResult firstStream = connect(first);
        MvcResult secondStream = connect(second);

        String id = createDocument(requester, List.of(first.id(), second.id()));
        assertThat(received(firstStream)).contains("event:approval", "\"type\":\"requested\"", "\"approvalId\":\"" + id + "\"");
        assertThat(received(secondStream)).doesNotContain("event:approval");

        decide(first, id, Map.of("decision", "approve"));
        assertThat(received(secondStream)).contains("\"type\":\"requested\"");
        assertThat(received(requesterStream)).doesNotContain("event:approval");

        decide(second, id, Map.of("decision", "approve"));
        assertThat(received(requesterStream)).contains("\"type\":\"approved\"");
    }

    @Test
    void notifiesRejectionAndWithdrawal() throws Exception {
        String admin = adminToken();
        Member requester = newMember(admin, "ADMIN");
        Member approver = newMember(admin, "ADMIN");
        MvcResult requesterStream = connect(requester);
        MvcResult approverStream = connect(approver);

        decide(approver, createDocument(requester, List.of(approver.id())), Map.of("decision", "reject", "reason", "사유"));
        assertThat(received(requesterStream)).contains("\"type\":\"rejected\"");

        String id = createDocument(requester, List.of(approver.id()));
        create("/approvals/" + id + "/withdraw", requester.token(), Map.of()).andExpect(status().isNoContent());
        assertThat(received(approverStream)).contains("\"type\":\"withdrawn\"");
    }

    @Test
    void acceptsTicketOnlyOnce() throws Exception {
        String ticket = ticket(newMember(adminToken(), "ADMIN"));

        // nginx가 응답을 모아 두면 알림이 늦게 가므로 버퍼링을 끄라고 알린다
        mvc.perform(get("/notifications/stream").param("ticket", ticket))
                .andExpect(request().asyncStarted())
                .andExpect(header().string("X-Accel-Buffering", "no"));
        mvc.perform(get("/notifications/stream").param("ticket", ticket)).andExpect(status().isUnauthorized());
        mvc.perform(get("/notifications/stream").param("ticket", "unknown")).andExpect(status().isUnauthorized());
        mvc.perform(post("/notifications/ticket")).andExpect(status().isUnauthorized());
    }

    private String ticket(Member member) throws Exception {
        String body = create("/notifications/ticket", member.token(), Map.of())
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return mapper.readTree(body).get("ticket").asString();
    }

    private MvcResult connect(Member member) throws Exception {
        return mvc.perform(get("/notifications/stream").param("ticket", ticket(member)))
                .andExpect(request().asyncStarted())
                .andReturn();
    }

    private static String received(MvcResult stream) throws Exception {
        return stream.getResponse().getContentAsString(StandardCharsets.UTF_8);
    }

    private String createDocument(Member requester, List<String> approverIds) throws Exception {
        create("/approvals", requester.token(),
                Map.of("form", "general", "title", "알림 제목", "content", "내용", "approverIds", approverIds))
                .andExpect(status().isNoContent());
        return mapper.readTree(read("/approvals?box=mine", requester.token()).andReturn().getResponse().getContentAsString())
                .get("items").get(0).get("id").asString();
    }

    private void decide(Member approver, String id, Map<String, Object> body) throws Exception {
        create("/approvals/" + id + "/decision", approver.token(), body).andExpect(status().isNoContent());
    }
}
