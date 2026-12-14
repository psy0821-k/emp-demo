package com.example.server;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.ObjectMapper;

/** 임시 PostgreSQL을 쓰는 API 테스트의 공통 도구. 테스트 클래스들은 같은 DB를 함께 쓴다 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(EmbeddedDatabase.class)
abstract class ApiTestBase {

    /** 실행할 때마다 만드는 값이라 저장소에 비밀이 남지 않는다 */
    protected static final String PASSWORD = UUID.randomUUID().toString();
    private static final String JWT_SECRET = UUID.randomUUID().toString();

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.password", () -> "unused");
        registry.add("app.jwt-secret", () -> JWT_SECRET);
        registry.add("app.seed-admin-password", () -> PASSWORD);
        registry.add("app.outbox-dir", () -> "build/outbox");
        // 테스트는 밖으로 요청하지 않는다
        registry.add("app.holiday-api-url", () -> "");
        registry.add("app.holiday-api-key", () -> "");
    }

    @Autowired
    protected MockMvc mvc;
    @Autowired
    protected ObjectMapper mapper;

    protected ResultActions login(String loginId, String password) throws Exception {
        return mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("loginId", loginId, "password", password))));
    }

    /** ADMIN의 Authorization 헤더 값 */
    protected String adminToken() throws Exception {
        return "Bearer " + mapper.readTree(login("ADMIN", PASSWORD).andReturn().getResponse().getContentAsString())
                .get("accessToken").asString();
    }

    protected ResultActions read(String url, String token) throws Exception {
        return mvc.perform(get(url).header("Authorization", token));
    }

    protected ResultActions create(String url, String token, Map<String, ?> body) throws Exception {
        return send(post(url), token, body);
    }

    protected ResultActions update(String url, String token, Map<String, ?> body) throws Exception {
        return send(put(url), token, body);
    }

    private ResultActions send(MockHttpServletRequestBuilder request, String token, Map<String, ?> body) throws Exception {
        return mvc.perform(request.header("Authorization", token).contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(body)));
    }
}
