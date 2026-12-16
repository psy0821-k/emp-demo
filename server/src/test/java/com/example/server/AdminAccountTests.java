package com.example.server;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.http.MediaType;

class AdminAccountTests extends ApiTestBase {

    @Test
    void managesAccountLifecycle() throws Exception {
        String token = adminToken();
        Map<String, Object> input = Map.of("loginId", "staff.one", "name", "담당자", "email", "staff@example.com", "roleId", "ADMIN");
        String id = mapper.readTree(create("/admin-accounts", token, input).andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).get("id").asString();
        create("/admin-accounts", token, input).andExpect(status().isConflict())
                .andExpect(jsonPath("$.fieldErrors.loginId").exists());
        String password = temporaryPassword("staff.one");
        login("staff.one", password).andExpect(status().isOk());
        read("/admin-accounts?query=staff.one", token).andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.items[0].lastLoginAt").isString());

        mvc.perform(MockMvcRequestBuilders.patch("/admin-accounts/" + id).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("name", "바꿈", "email", "a@b.co", "roleId", "ADMIN"))))
                .andExpect(jsonPath("$.name").value("바꿈"));

        create("/admin-accounts/" + id + "/lock", token, Map.of()).andExpect(jsonPath("$.locked").value(true));
        login("staff.one", password).andExpect(status().isUnauthorized());
        create("/admin-accounts/1/lock", token, Map.of()).andExpect(status().isConflict());
        create("/admin-accounts/" + id + "/unlock", token, Map.of()).andExpect(jsonPath("$.locked").value(false));

        create("/admin-accounts/" + id + "/reset-password", token, Map.of()).andExpect(status().isNoContent());
        login("staff.one", password).andExpect(status().isUnauthorized());
        login("staff.one", temporaryPassword("staff.one")).andExpect(status().isOk());

        read("/admin-accounts/" + id + "/login-history?size=50", token)
                .andExpect(jsonPath("$.items[0].success").value(true))
                .andExpect(jsonPath("$.items[1].reason").value("비밀번호 불일치"))
                .andExpect(jsonPath("$.items[2].reason").value("잠긴 계정"));
        read("/audit-logs?actor=staff.one", token).andExpect(jsonPath("$.items[0].action").value("login"))
                .andExpect(jsonPath("$.items[1].action").value("loginFail"));
        read("/audit-logs?actor=관리자&size=100", token)
                .andExpect(jsonPath("$.items[?(@.target=='/admin-accounts' && @.action=='create')]").isNotEmpty());
        read("/audit-logs?from=2026-13-01", token).andExpect(status().isBadRequest());
    }

    @Test
    void blocksAfterRepeatedFailures() throws Exception {
        String token = adminToken();
        create("/admin-accounts", token, Map.of("loginId", "staff.two", "name", "담당자", "email", "two@example.com", "roleId", "ADMIN"))
                .andExpect(status().isCreated());
        String password = temporaryPassword("staff.two");
        for (int attempt = 0; attempt < 5; attempt++) {
            login("staff.two", "wrong").andExpect(status().isUnauthorized());
        }
        // 맞는 비밀번호도 차단 시간 동안에는 거절한다
        login("staff.two", password).andExpect(status().isUnauthorized());
        assertThat(mapper.readTree(read("/admin-accounts?query=staff.two", token).andReturn().getResponse().getContentAsString())
                .get("items").get(0).get("locked").asBoolean()).isFalse();
    }

    @Test
    void changesOwnPassword() throws Exception {
        String adminToken = adminToken();
        create("/admin-accounts", adminToken,
                Map.of("loginId", "staff.pw", "name", "변경자", "email", "pw@example.com", "roleId", "ADMIN"))
                .andExpect(status().isCreated());
        String temporary = temporaryPassword("staff.pw");
        MvcResult first = login("staff.pw", temporary).andExpect(status().isOk()).andReturn();
        String token = "Bearer " + mapper.readTree(first.getResponse().getContentAsString()).get("accessToken").asString();
        Cookie firstCookie = first.getResponse().getCookie("refreshToken");
        Cookie otherCookie = login("staff.pw", temporary).andReturn().getResponse().getCookie("refreshToken");

        create("/auth/password", token, Map.of("currentPassword", "wrong-password1", "newPassword", "Better-pass1"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.currentPassword").exists());
        create("/auth/password", token, Map.of("currentPassword", temporary, "newPassword", "short1"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.newPassword").exists());
        create("/auth/password", token, Map.of("currentPassword", temporary, "newPassword", "onlyletters"))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.newPassword").exists());
        create("/auth/password", token, Map.of("currentPassword", temporary, "newPassword", temporary))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fieldErrors.newPassword").exists());

        // 리프레시 쿠키는 /api/auth 아래 요청에 브라우저가 함께 보낸다
        mvc.perform(MockMvcRequestBuilders.post("/auth/password").cookie(firstCookie).header("Authorization", token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("currentPassword", temporary, "newPassword", "Better-pass1"))))
                .andExpect(status().isNoContent());
        login("staff.pw", temporary).andExpect(status().isUnauthorized());
        login("staff.pw", "Better-pass1").andExpect(status().isOk());
        // 지금 로그인은 유지하고 다른 로그인은 끊는다
        mvc.perform(MockMvcRequestBuilders.post("/auth/refresh").cookie(firstCookie)).andExpect(status().isOk());
        mvc.perform(MockMvcRequestBuilders.post("/auth/refresh").cookie(otherCookie)).andExpect(status().isUnauthorized());
        // 기록에는 비밀번호 변경이 남고 비밀번호는 남지 않는다
        read("/audit-logs?size=100", adminToken).andExpect(jsonPath("$.items[?(@.target=='/auth/password')]").isNotEmpty());
    }

    private static String temporaryPassword(String loginId) throws IOException {
        return Files.readAllLines(Path.of("build/outbox", loginId + ".txt")).get(1).split(": ")[1];
    }
}
