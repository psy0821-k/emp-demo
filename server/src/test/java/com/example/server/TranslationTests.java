package com.example.server;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;

/** 서버에 등록한 이름의 번역 */
class TranslationTests extends ApiTestBase {

    @Test
    void managesTranslations() throws Exception {
        String admin = adminToken();
        String name = "번역대상" + UUID.randomUUID().toString().substring(0, 8);

        create("/translations", admin, Map.of("kind", "wrong", "ko", " ", "en", ""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.kind").exists())
                .andExpect(jsonPath("$.fieldErrors.ko").exists())
                .andExpect(jsonPath("$.fieldErrors.en").exists());
        String id = mapper.readTree(create("/translations", admin, Map.of("kind", "department", "ko", name, "en", "Target Team"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString()).get("id").asString();
        create("/translations", admin, Map.of("kind", "department", "ko", name, "en", "Other"))
                .andExpect(status().isConflict());

        read("/translations?kind=department&q=" + name, admin)
                .andExpect(jsonPath("$.totalCount").value(1))
                .andExpect(jsonPath("$.items[0].en").value("Target Team"));
        read("/translations?kind=unit&q=" + name, admin).andExpect(jsonPath("$.totalCount").value(0));
        update("/translations/" + id, admin, Map.of("kind", "department", "ko", name, "en", "Renamed Team"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.en").value("Renamed Team"));

        mvc.perform(delete("/translations/" + id).header("Authorization", admin)).andExpect(status().isNoContent());
        mvc.perform(delete("/translations/" + id).header("Authorization", admin)).andExpect(status().isNotFound());
    }

    /** 화면 전체가 번역을 읽으므로 로그인만 하면 조회할 수 있고, 바꾸려면 권한이 있어야 한다 */
    @Test
    void staffReadsButCannotChange() throws Exception {
        String admin = adminToken();
        String loginId = "tr" + UUID.randomUUID().toString().substring(0, 8);
        create("/admin-accounts", admin, Map.of("loginId", loginId, "name", "번역직원", "email", loginId + "@example.com",
                "roleId", "STAFF")).andExpect(status().isCreated());
        String temporary = Files.readAllLines(Path.of("build/outbox", loginId + ".txt")).get(1).split(": ")[1];
        String staff = "Bearer " + mapper.readTree(login(loginId, temporary).andReturn().getResponse().getContentAsString())
                .get("accessToken").asString();

        read("/translations", staff).andExpect(status().isOk());
        create("/translations", staff, Map.of("kind", "unit", "ko", "상자", "en", "box")).andExpect(status().isForbidden());
    }
}
