package com.example.server;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;

/** 배포본 체험 계정. 비밀번호를 설정했을 때만 만든다 */
@TestPropertySource(properties = "app.demo-password=demo-pass-1")
class DemoAccountTests extends ApiTestBase {

    @Test
    void createsManagerAndStaffButNotAnotherAdmin() throws Exception {
        login("manager01", "demo-pass-1").andExpect(status().isOk()).andExpect(jsonPath("$.user.role.id").value("MANAGER"));
        login("staff01", "demo-pass-1").andExpect(status().isOk()).andExpect(jsonPath("$.user.role.id").value("STAFF"));
        login("ADMIN", "demo-pass-1").andExpect(status().isUnauthorized());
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
