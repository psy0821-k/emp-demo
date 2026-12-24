package com.example.server.auth;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.annotation.Order;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * 배포본을 둘러보는 사람이 함께 쓰는 팀장·직원·관리자 계정. 비밀번호(APP_DEMO_PASSWORD)를 설정했을 때만 만든다.
 * 비밀번호가 공개되므로 배포자의 ADMIN 계정과는 따로 두고, 다른 사람의 로그인을 막는 변경은 거절한다
 */
@Component
public class DemoAccounts {

    private record DemoAccount(String loginId, String name, String roleId) {
    }

    /** 화면의 로그인 안내(src/configs/auth-config.ts)와 같은 아이디다 */
    private static final List<DemoAccount> ACCOUNTS = List.of(
            new DemoAccount("manager01", "체험 팀장", "MANAGER"),
            new DemoAccount("staff01", "체험 직원", "STAFF"),
            new DemoAccount("admin01", "체험 관리자", "ADMIN"));

    private final AccountRepository accounts;
    private final PasswordEncoder passwords;
    private final String password;

    private final JdbcClient jdbc;

    DemoAccounts(AccountRepository accounts, PasswordEncoder passwords, JdbcClient jdbc,
            @Value("${app.demo-password}") String password) {
        this.accounts = accounts;
        this.passwords = passwords;
        this.jdbc = jdbc;
        this.password = password;
    }

    /** 함께 쓰는 계정이라 한 사람이 비밀번호를 바꾸면 다른 사람이 못 들어온다 */
    boolean isShared(String loginId) {
        return !password.isBlank() && ACCOUNTS.stream().anyMatch(account -> account.loginId().equalsIgnoreCase(loginId));
    }

    /** 업무 예시 자료를 넣는 팀장, 직원 순서. 관리자는 빼며 비밀번호를 설정하지 않았으면 비어 있다 */
    public List<Account> accounts() {
        if (password.isBlank()) {
            return List.of();
        }
        return ACCOUNTS.stream()
                .filter(demo -> !demo.roleId().equals("ADMIN"))
                .flatMap(demo -> accounts.findByLoginId(demo.loginId()).stream())
                .toList();
    }

    /** ADMIN을 만드는 시작 작업이 끝난 뒤에 만든다. 먼저 만들면 ADMIN 계정이 생성되지 않는다 */
    @EventListener(ApplicationReadyEvent.class)
    @Order(0)
    void seed() {
        if (password.isBlank()) {
            return;
        }
        ACCOUNTS.stream()
                .filter(account -> !accounts.existsByLoginIdIgnoreCase(account.loginId()))
                .forEach(account -> accounts.save(
                        new Account(account.loginId(), account.name(), passwords.encode(password), account.roleId())));
        linkToOneDepartment();
    }

    /**
     * 근무 인원 경고를 볼 수 있게 두 계정을 같은 부서의 시연 직원에 잇고 주간 최소 인원을 둔다.
     * 직원이 없거나 이미 연결한 계정이 있으면 손대지 않는다
     */
    private void linkToOneDepartment() {
        List<Account> demos = accounts();
        if (demos.stream().anyMatch(account -> account.getEmployeeId() != null)) {
            return;
        }
        List<Long> employees = jdbc.sql("""
                select id from (
                    select id, department_id, count(*) over (partition by department_id) as members
                    from employee
                    where status = 'active' and id not in (select employee_id from account where employee_id is not null)
                ) free
                where members >= ?
                order by department_id, id
                limit ?""")
                .params(demos.size(), demos.size())
                .query(Long.class)
                .list();
        if (employees.size() < demos.size()) {
            return;
        }
        for (int index = 0; index < demos.size(); index++) {
            demos.get(index).linkEmployee(employees.get(index));
            accounts.save(demos.get(index));
        }
        jdbc.sql("update attendance_setting set min_day = ? where min_day = 0").param(demos.size()).update();
    }
}
