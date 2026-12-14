package com.example.server;

import static org.assertj.core.api.Assertions.assertThat;

import java.sql.Connection;
import java.sql.Statement;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Executors;
import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.annotation.DirtiesContext;

/** 교육 신청이 동시에 들어와도 정원을 넘기지 않는지. 만든 직원이 다른 테스트의 사번에 영향을 주지 않게 DB를 버린다 */
@DirtiesContext
class TrainingConcurrencyTests extends ApiTestBase {

    @Autowired
    private DataSource dataSource;

    @Test
    void concurrentEnrollmentsDoNotExceedCapacity() throws Exception {
        String token = adminToken();
        String first = newEmployee(token, "동시신청일");
        String second = newEmployee(token, "동시신청이");
        // 다른 테스트가 목록의 첫 과정을 읽으므로 오래된 날짜로 맨 뒤에 둔다
        create("/trainings", token, Map.of("title", "동시 신청", "date", "2000-01-01", "capacity", 1, "required", false,
                "approval", "auto"));
        String courseId = lastCourseId(token);

        try (var executor = Executors.newFixedThreadPool(2)) {
            List<CompletableFuture<Integer>> requests;
            // 과정을 먼저 잠가 두 요청이 모두 기다리게 한 뒤 한꺼번에 풀어 준다
            try (Connection holder = dataSource.getConnection(); Statement statement = holder.createStatement()) {
                holder.setAutoCommit(false);
                statement.execute("select id from training_course where id = " + Long.parseLong(courseId) + " for update");
                requests = List.of(first, second).stream()
                        .map(employeeId -> CompletableFuture.supplyAsync(() -> enroll(courseId, employeeId, token), executor))
                        .toList();
                Thread.sleep(1500);
                holder.commit();
            }
            assertThat(requests.stream().map(CompletableFuture::join)).containsExactlyInAnyOrder(204, 409);
        }
    }

    private int enroll(String courseId, String employeeId, String token) {
        try {
            return create("/trainings/" + courseId + "/enrollments", token, Map.of("employeeId", employeeId))
                    .andReturn().getResponse().getStatus();
        } catch (Exception error) {
            throw new IllegalStateException(error);
        }
    }

    private String newEmployee(String token, String name) throws Exception {
        String body = create("/employees", token, Map.of("name", name, "departmentId", "2", "position", "사원",
                "joinedAt", "2020-01-01", "email", "", "phone", ""))
                .andReturn().getResponse().getContentAsString();
        return mapper.readTree(body).get("id").asString();
    }

    private String lastCourseId(String token) throws Exception {
        var items = mapper.readTree(read("/trainings", token).andReturn().getResponse().getContentAsString()).get("items");
        return items.get(items.size() - 1).get("id").asString();
    }
}
