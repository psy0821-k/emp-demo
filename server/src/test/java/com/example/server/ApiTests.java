package com.example.server;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MvcResult;

class ApiTests extends ApiTestBase {

    @Test
    void unknownPathAnswersInTheErrorFormat() throws Exception {
        read("/no-such-path", adminToken()).andExpect(status().isNotFound()).andExpect(jsonPath("$.message").isNotEmpty());
    }

    @Test
    void healthIsOpenButHidesDetailsAndOtherEndpoints() throws Exception {
        mvc.perform(get("/actuator/health")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.components").doesNotExist());
        mvc.perform(get("/actuator/env")).andExpect(status().isUnauthorized());
    }

    @Test
    void loginRefreshLogout() throws Exception {
        MvcResult login = login("ADMIN", PASSWORD).andExpect(status().isOk())
                .andExpect(jsonPath("$.user.permissions.employees.read").value(1))
                .andReturn();
        Cookie cookie = login.getResponse().getCookie("refreshToken");
        assertThat(cookie).isNotNull();
        assertThat(cookie.isHttpOnly()).isTrue();

        mvc.perform(post("/auth/refresh").cookie(cookie)).andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isString());
        mvc.perform(post("/auth/logout").cookie(cookie)).andExpect(status().isNoContent());
        mvc.perform(post("/auth/refresh").cookie(cookie)).andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsWrongPasswordAndMissingToken() throws Exception {
        login("ADMIN", "wrong").andExpect(status().isUnauthorized());
        login("ADMIN", "x".repeat(100)).andExpect(status().isUnauthorized());
        mvc.perform(get("/employees")).andExpect(status().isUnauthorized()).andExpect(jsonPath("$.message").isString());
    }

    @Test
    void managesDepartmentsAndEmployees() throws Exception {
        String token = adminToken();

        create("/departments", token, Map.of("name", "품질팀", "parentId", "1")).andExpect(status().isCreated());
        // 새 부서는 상위 부서의 마지막 자식으로 놓인다
        mvc.perform(get("/departments").header("Authorization", token)).andExpect(jsonPath("$[3].name").value("품질팀"));

        create("/employees", token, Map.of("name", "", "departmentId", "9", "joinedAt", "2026-02-30"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.departmentId").exists())
                .andExpect(jsonPath("$.fieldErrors.joinedAt").exists());

        Map<String, String> employee = Map.of("name", "김민준", "departmentId", "2", "positionId", "1", "joinedAt", "2026-03-02");
        // 다른 테스트가 먼저 직원을 만들 수 있어 사번의 순번과 id는 정해 두지 않는다
        String created = create("/employees", token, employee).andExpect(status().isCreated())
                .andExpect(jsonPath("$.employeeNo").value(org.hamcrest.Matchers.matchesPattern("2026-\\d{4}")))
                .andExpect(jsonPath("$.position").value("사원"))
                .andReturn().getResponse().getContentAsString();
        update("/employees/" + mapper.readTree(created).get("id").asString(), token, employee).andExpect(status().isOk());

        mvc.perform(get("/employees?departmentId=1&includeChildren=true").param("q", "인사").header("Authorization", token))
                .andExpect(jsonPath("$.totalCount").value(1))
                .andExpect(jsonPath("$.items[0].departmentName").value("인사팀"));
        // LIKE 특수문자는 글자로만 찾는다
        mvc.perform(get("/employees").param("q", "%").header("Authorization", token))
                .andExpect(jsonPath("$.totalCount").value(0));
    }
}
