package com.example.server.board;

import com.example.server.auth.Account;
import com.example.server.auth.DemoAccounts;
import java.time.LocalDate;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * 배포본 게시판이 비어 보이지 않게 글과 댓글을 넣는다.
 * `APP_SEED_SAMPLE_DATA=true`이고 글이 한 건도 없을 때만 넣는다
 */
@Component
public class SampleBoardSeeder {

    private final JdbcClient jdbc;
    private final DemoAccounts demoAccounts;
    private final boolean isEnabled;

    SampleBoardSeeder(JdbcClient jdbc, DemoAccounts demoAccounts, @Value("${app.seed-sample-data}") boolean isEnabled) {
        this.jdbc = jdbc;
        this.demoAccounts = demoAccounts;
        this.isEnabled = isEnabled;
    }

    /** 체험 계정을 만든 뒤에 실행한다 */
    @EventListener(ApplicationReadyEvent.class)
    @Order
    @Transactional
    public void seed() {
        // 팀장, 직원 순서
        List<Account> demos = demoAccounts.accounts();
        if (!isEnabled || demos.size() != 2 || jdbc.sql("select count(*) from post").query(Long.class).single() > 0) {
            return;
        }
        Account manager = demos.get(0);
        Account staff = demos.get(1);

        addPost(manager, "감염관리 교육 일정 안내", "다음 달 둘째 주에 전 직원 감염관리 교육이 있습니다. 근무표를 확인해 주세요.",
                true, 5);
        addPost(staff, "3층 처치실 물품 위치 변경", "소독 물품을 처치실 입구 수납장으로 옮겼습니다.", false, 3);
        long question = addPost(staff, "연차 신청은 언제까지 하나요?", "다음 달 근무표가 나오기 전에 신청해야 하는지 궁금합니다.",
                false, 1);
        jdbc.sql("insert into post_comment (post_id, body, author_id, author_name, created_at) values (?, ?, ?, ?, ?)")
                .params(question, "매달 20일까지 결재 메뉴에서 신청해 주세요.", manager.getId(), manager.getName(), LocalDate.now())
                .update();
    }

    private long addPost(Account author, String title, String body, boolean isPinned, int daysAgo) {
        return jdbc.sql("insert into post (title, body, author_id, author_name, created_at, pinned) "
                        + "values (?, ?, ?, ?, ?, ?) returning id")
                .params(title, body, author.getId(), author.getName(), LocalDate.now().minusDays(daysAgo), isPinned)
                .query(Long.class)
                .single();
    }
}
