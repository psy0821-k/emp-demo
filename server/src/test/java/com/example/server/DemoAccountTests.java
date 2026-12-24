package com.example.server;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.server.approval.SampleApprovalSeeder;
import com.example.server.board.SampleBoardSeeder;
import com.example.server.payroll.SamplePayrollSeeder;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.TestPropertySource;

/** 배포본 체험 계정. 비밀번호를 설정했을 때만 만든다 */
@TestPropertySource(properties = {"app.demo-password=demo-pass-1", "app.seed-sample-data=true"})
class DemoAccountTests extends ApiTestBase {

    @Autowired
    private JdbcClient jdbc;
    @Autowired
    private SamplePayrollSeeder payrollSeeder;
    @Autowired
    private SampleApprovalSeeder approvalSeeder;
    @Autowired
    private SampleBoardSeeder boardSeeder;

    @Test
    void letsVisitorsSeePayslips() throws Exception {
        // 테스트 클래스들이 DB를 함께 쓰므로, 급여를 비운 처음 상태에서 확인한다
        jdbc.sql("delete from payroll_closed").update();
        jdbc.sql("delete from payroll_edit").update();
        jdbc.sql("delete from payroll_wage").update();
        payrollSeeder.seed();
        payrollSeeder.seed();

        String month = YearMonth.now().minusMonths(1).toString();
        for (String loginId : List.of("manager01", "staff01")) {
            read("/payroll/payslips", token(loginId))
                    .andExpect(jsonPath("$.length()").value(1))
                    .andExpect(jsonPath("$[0].month").value(month))
                    .andExpect(jsonPath("$[0].department").isNotEmpty())
                    .andExpect(jsonPath("$[0].net").isNumber());
        }
    }

    @Test
    void showsSampleApprovalsAndPosts() throws Exception {
        jdbc.sql("delete from approval_step").update();
        jdbc.sql("delete from approval").update();
        jdbc.sql("delete from post").update();
        // 방문자가 팀장 계정으로 올린 문서가 있어도 직원의 예시 문서는 넣는다
        String staffId = mapper.readTree(read("/approvers", token("manager01")).andReturn().getResponse().getContentAsString())
                .valueStream().filter(item -> item.get("name").asString().equals("체험 직원")).findFirst().orElseThrow()
                .get("id").asString();
        create("/approvals", token("manager01"),
                Map.of("form", "general", "title", "방문자 문서", "content", "내용", "approverIds", List.of(staffId)))
                .andExpect(status().isNoContent());
        approvalSeeder.seed();
        approvalSeeder.seed();
        boardSeeder.seed();
        boardSeeder.seed();

        // 팀장에게는 결재할 문서가, 직원에게는 진행 상태가 다른 신청 문서가 보인다
        read("/approvals", token("manager01")).andExpect(jsonPath("$.items.length()").value(2));
        read("/approvals?box=mine", token("staff01")).andExpect(jsonPath("$.items.length()").value(4));
        read("/board", token("staff01"))
                .andExpect(jsonPath("$.items.length()").value(3))
                .andExpect(jsonPath("$.items[0].pinned").value(true));
    }

    @Test
    void createsManagerAndStaffButNotAnotherAdmin() throws Exception {
        login("manager01", "demo-pass-1").andExpect(status().isOk()).andExpect(jsonPath("$.user.role.id").value("MANAGER"));
        login("staff01", "demo-pass-1").andExpect(status().isOk()).andExpect(jsonPath("$.user.role.id").value("STAFF"));
        login("ADMIN", "demo-pass-1").andExpect(status().isUnauthorized());
    }

    @Test
    void letsVisitorsSeeShortStaffWarning() throws Exception {
        String staff = token("staff01");
        String manager = token("manager01");
        String approver = mapper.readTree(read("/approvers", staff).andReturn().getResponse().getContentAsString())
                .valueStream().filter(item -> item.get("name").asString().equals("체험 팀장")).findFirst().orElseThrow()
                .get("id").asString();
        create("/approvals", staff, Map.of("form", "leave", "title", "휴가", "content", "휴가 신청", "approverIds",
                List.of(approver), "leave", Map.of("type", "annual", "startDate", "2027-03-08", "endDate", "2027-03-08")))
                .andExpect(status().isNoContent());
        String id = mapper.readTree(read("/approvals", manager).andReturn().getResponse().getContentAsString())
                .get("items").get(0).get("id").asString();

        read("/approvals/" + id, manager)
                .andExpect(jsonPath("$.coverage.linked").value(true))
                .andExpect(jsonPath("$.coverage.shortages[0].remaining").value(1))
                .andExpect(jsonPath("$.coverage.shortages[0].minimum").value(2));
    }

    private String token(String loginId) throws Exception {
        return "Bearer " + mapper.readTree(login(loginId, "demo-pass-1").andReturn().getResponse().getContentAsString())
                .get("accessToken").asString();
    }

    @Test
    void keepsSharedPasswordUnchangeable() throws Exception {
        String token = "Bearer " + mapper.readTree(login("staff01", "demo-pass-1").andReturn().getResponse()
                .getContentAsString()).get("accessToken").asString();

        create("/auth/password", token, Map.of("currentPassword", "demo-pass-1", "newPassword", "another-pass-2"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.message").value("체험 계정은 비밀번호를 바꿀 수 없습니다."));
        login("staff01", "demo-pass-1").andExpect(status().isOk());
    }

    @Test
    void stillLetsOtherAccountsChangePassword() throws Exception {
        Member member = newMember(adminToken(), "STAFF");
        // 새 계정의 임시 비밀번호는 모르므로, 틀린 현재 비밀번호가 입력 오류로 처리되는지만 본다
        create("/auth/password", member.token(), Map.of("currentPassword", "wrong-pass-1", "newPassword", "another-pass-2"))
                .andExpect(status().isBadRequest());
    }
}
