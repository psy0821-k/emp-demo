package com.example.server;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import jakarta.servlet.http.Cookie;
import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@Import(ApiTests.Database.class)
class ApiTests {

    /** 실행할 때마다 만드는 값이라 저장소에 비밀이 남지 않는다 */
    private static final String PASSWORD = UUID.randomUUID().toString();

    @TestConfiguration(proxyBeanMethods = false)
    static class Database {

        @Bean(destroyMethod = "close")
        EmbeddedPostgres postgres() throws IOException {
            return EmbeddedPostgres.start();
        }

        @Bean
        DataSource dataSource(EmbeddedPostgres postgres) {
            return postgres.getPostgresDatabase();
        }
    }

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.password", () -> "unused");
        registry.add("app.jwt-secret", () -> UUID.randomUUID().toString());
        registry.add("app.seed-admin-password", () -> PASSWORD);
    }

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper mapper;

    @Test
    void loginRefreshLogout() throws Exception {
        MvcResult login = login(PASSWORD).andExpect(status().isOk())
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
        login("wrong").andExpect(status().isUnauthorized());
        login("x".repeat(100)).andExpect(status().isUnauthorized());
        mvc.perform(get("/employees")).andExpect(status().isUnauthorized()).andExpect(jsonPath("$.message").isString());
    }

    @Test
    void managesDepartmentsAndEmployees() throws Exception {
        String token = "Bearer " + mapper.readTree(login(PASSWORD).andReturn().getResponse().getContentAsString())
                .get("accessToken").asString();

        send(post("/departments"), token, Map.of("name", "품질팀", "parentId", "1")).andExpect(status().isCreated());
        // 새 부서는 상위 부서의 마지막 자식으로 놓인다
        mvc.perform(get("/departments").header("Authorization", token)).andExpect(jsonPath("$[3].name").value("품질팀"));

        send(post("/employees"), token, Map.of("name", "", "departmentId", "9", "joinedAt", "2026-02-30"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.departmentId").exists())
                .andExpect(jsonPath("$.fieldErrors.joinedAt").exists());

        Map<String, String> employee = Map.of("name", "김민준", "departmentId", "2", "positionId", "1", "joinedAt", "2026-03-02");
        send(post("/employees"), token, employee).andExpect(status().isCreated())
                .andExpect(jsonPath("$.employeeNo").value("2026-0001"))
                .andExpect(jsonPath("$.position").value("사원"));
        send(put("/employees/1"), token, employee).andExpect(status().isOk());

        mvc.perform(get("/employees?departmentId=1&includeChildren=true").param("q", "인사").header("Authorization", token))
                .andExpect(jsonPath("$.totalCount").value(1))
                .andExpect(jsonPath("$.items[0].departmentName").value("인사팀"));
        // LIKE 특수문자는 글자로만 찾는다
        mvc.perform(get("/employees").param("q", "%").header("Authorization", token))
                .andExpect(jsonPath("$.totalCount").value(0));
    }

    private ResultActions login(String password) throws Exception {
        return mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("loginId", "ADMIN", "password", password))));
    }

    private ResultActions send(MockHttpServletRequestBuilder request, String token, Map<String, String> body) throws Exception {
        return mvc.perform(request.header("Authorization", token).contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(body)));
    }
}
