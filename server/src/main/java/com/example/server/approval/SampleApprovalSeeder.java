package com.example.server.approval;

import com.example.server.auth.Account;
import com.example.server.auth.DemoAccounts;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * 배포본 결재함이 비어 보이지 않게 직원이 팀장에게 올린 문서를 넣는다.
 * `APP_SEED_SAMPLE_DATA=true`이고 체험 직원이 올린 문서가 한 건도 없을 때만 넣는다
 */
@Component
public class SampleApprovalSeeder {

    private final ApprovalService service;
    private final ApprovalRepository approvals;
    private final DemoAccounts demoAccounts;
    private final boolean isEnabled;

    SampleApprovalSeeder(ApprovalService service, ApprovalRepository approvals, DemoAccounts demoAccounts,
            @Value("${app.seed-sample-data}") boolean isEnabled) {
        this.service = service;
        this.approvals = approvals;
        this.demoAccounts = demoAccounts;
        this.isEnabled = isEnabled;
    }

    /** 체험 계정을 만들고 직원에 이은 뒤에 실행한다 */
    @EventListener(ApplicationReadyEvent.class)
    @Order
    @Transactional
    public void seed() {
        // 팀장, 직원 순서
        List<Account> demos = demoAccounts.accounts();
        boolean isLinked = demos.size() == 2 && demos.stream().allMatch(account -> account.getEmployeeId() != null);
        if (!isEnabled || !isLinked) {
            return;
        }
        Account manager = demos.get(0);
        Account staff = demos.get(1);
        if (approvals.findAllByOrderByIdDesc().stream().anyMatch(doc -> doc.isRequestedBy(staff.getId()))) {
            return;
        }
        List<String> approverIds = List.of(String.valueOf(manager.getId()));

        service.create(staff, Map.of("form", "general", "title", "신규 간호사 교육 계획",
                "content", "3월 입사자 2명의 병동 적응 교육 일정을 올립니다.", "approverIds", approverIds));
        decideLatest(manager, Map.of("decision", "approve"));
        service.create(staff, Map.of("form", "general", "title", "휴게실 비품 교체 요청",
                "content", "휴게실 의자 4개를 교체해 주세요.", "approverIds", approverIds));
        decideLatest(manager, Map.of("decision", "reject", "reason", "이번 분기 비품 예산을 모두 썼습니다."));
        service.create(staff, Map.of("form", "expense", "title", "학회 참가 교통비",
                "content", "감염관리 학회 왕복 교통비입니다.", "approverIds", approverIds, "expense",
                Map.of("usedAt", LocalDate.now().minusDays(3).toString(), "category", "교통비", "amount", 48_000)));
        String leaveDate = LocalDate.now().plusWeeks(2).with(TemporalAdjusters.nextOrSame(DayOfWeek.MONDAY)).toString();
        service.create(staff, Map.of("form", "leave", "title", "연차 신청", "content", "개인 사정으로 하루 쉽니다.",
                "approverIds", approverIds, "leave", Map.of("type", "annual", "startDate", leaveDate, "endDate", leaveDate)));
    }

    private void decideLatest(Account approver, Map<String, Object> decision) {
        String id = String.valueOf(approvals.findAllByOrderByIdDesc().get(0).getId());
        service.decide(id, approver.getId(), decision);
    }
}
