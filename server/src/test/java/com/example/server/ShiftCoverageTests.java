package com.example.server;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.JsonNode;

/** 휴가를 승인하면 같은 부서, 같은 근무조의 인원이 최소 인원보다 적어지는지 */
class ShiftCoverageTests extends ApiTestBase {

    /** 2027-03-08은 월요일이고 3월 13일은 토요일이다 */
    private static final String MONDAY = "2027-03-08";
    private static final String TUESDAY = "2027-03-09";
    private static final String SATURDAY = "2027-03-13";

    @Autowired
    private JdbcClient jdbc;

    @AfterEach
    void clearMinimum() throws Exception {
        setMinimum(adminToken(), 0);
    }

    @Test
    void warnsApproverAboutShortShiftsAndRequiresReason() throws Exception {
        String admin = adminToken();
        long department = newDepartment();
        Member requester = linkedMember(admin, department);
        linkedMember(admin, department);
        setMinimum(admin, 2);
        String id = requestLeave(requester, MONDAY, TUESDAY);

        read("/approvals/" + id, admin)
                .andExpect(jsonPath("$.coverage.linked").value(true))
                .andExpect(jsonPath("$.coverage.shortages.length()").value(2))
                .andExpect(jsonPath("$.coverage.shortages[0].date").value(MONDAY))
                .andExpect(jsonPath("$.coverage.shortages[0].shift").value("day"))
                .andExpect(jsonPath("$.coverage.shortages[0].remaining").value(1))
                .andExpect(jsonPath("$.coverage.shortages[0].minimum").value(2));
        approve(admin, id, "").andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.reason").exists());
        approve(admin, id, "대체 근무자를 정했습니다.").andExpect(status().isNoContent());
    }

    @Test
    void leavesOutColleaguesAlreadyOnApprovedLeave() throws Exception {
        String admin = adminToken();
        long department = newDepartment();
        Member requester = linkedMember(admin, department);
        Member colleague = linkedMember(admin, department);
        approve(admin, requestLeave(colleague, MONDAY, MONDAY), "").andExpect(status().isNoContent());
        setMinimum(admin, 1);
        String id = requestLeave(requester, MONDAY, TUESDAY);

        // 화요일에는 동료가 남아 있어 월요일만 부족하다
        read("/approvals/" + id, admin)
                .andExpect(jsonPath("$.coverage.shortages.length()").value(1))
                .andExpect(jsonPath("$.coverage.shortages[0].date").value(MONDAY))
                .andExpect(jsonPath("$.coverage.shortages[0].remaining").value(0));
    }

    @Test
    void ignoresDaysOff() throws Exception {
        String admin = adminToken();
        Member requester = linkedMember(admin, newDepartment());
        setMinimum(admin, 1);
        String id = requestLeave(requester, SATURDAY, SATURDAY);

        read("/approvals/" + id, admin).andExpect(jsonPath("$.coverage.shortages.length()").value(0));
        approve(admin, id, "").andExpect(status().isNoContent());
    }

    @Test
    void cannotCheckAccountWithoutEmployee() throws Exception {
        String admin = adminToken();
        Member requester = newMember(admin, "ADMIN");
        setMinimum(admin, 5);
        String id = requestLeave(requester, MONDAY, MONDAY);

        read("/approvals/" + id, admin).andExpect(jsonPath("$.coverage.linked").value(false));
        approve(admin, id, "").andExpect(status().isNoContent());
    }

    @Test
    void linksOneAccountPerEmployee() throws Exception {
        String admin = adminToken();
        long employee = newEmployee(newDepartment());
        Member first = newMember(admin, "STAFF");
        Member second = newMember(admin, "STAFF");

        link(admin, first, employee).andExpect(status().isOk()).andExpect(jsonPath("$.employeeId").value(String.valueOf(employee)));
        link(admin, second, employee).andExpect(status().isConflict());
        read("/admin-accounts/employees", admin)
                .andExpect(jsonPath("$[?(@.id == '" + employee + "')]").exists());
    }

    @Test
    void stillSavesAccountAfterLinkedEmployeeLeft() throws Exception {
        String admin = adminToken();
        long employee = newEmployee(newDepartment());
        Member member = newMember(admin, "STAFF");
        link(admin, member, employee).andExpect(status().isOk());
        jdbc.sql("update employee set status = 'left' where id = ?").param(employee).update();

        link(admin, member, employee).andExpect(status().isOk());
    }

    private long newDepartment() {
        return jdbc.sql("insert into department (name, sort_order) values (?, 99) returning id")
                .param("병동 " + UUID.randomUUID().toString().substring(0, 8))
                .query(Long.class)
                .single();
    }

    private long newEmployee(long departmentId) {
        return jdbc.sql("""
                insert into employee (status, name, department_id, position, joined_at, email, phone)
                values ('active', '간호사', ?, '사원', date '2024-01-02', '', '') returning id""")
                .param(departmentId)
                .query(Long.class)
                .single();
    }

    private Member linkedMember(String admin, long departmentId) throws Exception {
        Member member = newMember(admin, "ADMIN");
        link(admin, member, newEmployee(departmentId)).andExpect(status().isOk());
        return member;
    }

    private ResultActions link(String admin, Member member, long employeeId) throws Exception {
        JsonNode items = mapper.readTree(read("/admin-accounts?size=100", admin).andReturn().getResponse().getContentAsString())
                .get("items");
        JsonNode found = items.valueStream().filter(item -> item.get("id").asString().equals(member.id())).findFirst().orElseThrow();
        Map<String, Object> body = new HashMap<>();
        body.put("name", found.get("name").asString());
        body.put("email", found.get("email").asString());
        body.put("roleId", found.get("role").get("id").asString());
        body.put("employeeId", String.valueOf(employeeId));
        return mvc.perform(patch("/admin-accounts/" + member.id()).header("Authorization", admin)
                .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(body)));
    }

    private void setMinimum(String admin, int minimum) throws Exception {
        Map<String, Object> hours = Map.of("day", Map.of("start", "09:00", "end", "18:00"),
                "evening", Map.of("start", "13:00", "end", "22:00"), "night", Map.of("start", "22:00", "end", "07:00"));
        update("/attendance/settings", admin, Map.of("judgeLate", false, "annualDays", 15, "shifts", hours,
                "minimumStaff", Map.of("day", minimum, "evening", minimum, "night", minimum)))
                .andExpect(status().isNoContent());
    }

    private String requestLeave(Member requester, String start, String end) throws Exception {
        create("/approvals", requester.token(), Map.of("form", "leave", "title", "휴가", "content", "휴가 신청",
                "approverIds", List.of("1"), "leave", Map.of("type", "annual", "startDate", start, "endDate", end)))
                .andExpect(status().isNoContent());
        return mapper.readTree(read("/approvals?box=mine", requester.token()).andReturn().getResponse().getContentAsString())
                .get("items").get(0).get("id").asString();
    }

    private ResultActions approve(String approver, String id, String reason) throws Exception {
        return create("/approvals/" + id + "/decision", approver, Map.of("decision", "approve", "reason", reason));
    }
}
