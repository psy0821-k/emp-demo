package com.example.server.auth;

import com.example.server.common.ApiException;
import org.springframework.http.HttpStatus;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import java.security.SecureRandom;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 관리자 계정의 조회, 등록, 수정, 잠금, 비밀번호 초기화, 로그인 이력 */
@Service
@Transactional
public class AdminAccountService {

    private static final String ADMIN_ROLE_ID = "ADMIN";
    private static final int SEARCH_MAX_LENGTH = 100;
    /** 옮겨 적을 때 헷갈리는 글자(0, O, 1, l, I)는 뺀다 */
    private static final String PASSWORD_LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
    private static final int PASSWORD_LENGTH = 16;

    public record Accounts(List<AccountView> items, long total) {
    }

    public record LoginRecord(String at, String ip, boolean success, String reason) {
    }

    public record LoginRecords(List<LoginRecord> items, long total) {
    }

    public record EmployeeOption(String id, String name, String departmentName) {
    }

    private final AccountRepository accounts;
    private final JdbcClient jdbc;
    private final RefreshTokenRepository refreshTokens;
    private final LoginHistoryRepository history;
    private final PasswordEncoder passwords;
    private final PasswordDelivery delivery;
    private final Roles roles;
    private final DemoAccounts demoAccounts;
    private final SecureRandom random = new SecureRandom();

    AdminAccountService(AccountRepository accounts, RefreshTokenRepository refreshTokens, LoginHistoryRepository history,
            PasswordEncoder passwords, PasswordDelivery delivery, Roles roles,
            JdbcClient jdbc, DemoAccounts demoAccounts) {
        this.demoAccounts = demoAccounts;
        this.accounts = accounts;
        this.refreshTokens = refreshTokens;
        this.history = history;
        this.passwords = passwords;
        this.delivery = delivery;
        this.roles = roles;
        this.jdbc = jdbc;
    }

    public List<AuthService.RoleName> roles() {
        return roles.all().stream().map(role -> new AuthService.RoleName(role.id(), role.name())).toList();
    }

    @Transactional(readOnly = true)
    public Accounts list(Map<String, String> params) {
        ListQuery query = ListQuery.of(params, List.of());
        String keyword = Inputs.limit(Objects.requireNonNullElse(params.get("query"), "").strip(), SEARCH_MAX_LENGTH);
        // LIKE 특수문자는 글자로만 찾는다
        String pattern = "%" + keyword.toLowerCase(Locale.ROOT).replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
        var page = accounts.search(pattern, PageRequest.of(query.page() - 1, query.size(), Sort.by("id")));
        return new Accounts(page.getContent().stream().map(this::view).toList(), page.getTotalElements());
    }

    AccountView create(Map<String, Object> body) {
        String loginId = Inputs.text(body, "loginId");
        if (!loginId.matches("[a-z][a-z0-9._-]{3,29}")) {
            throw ApiException.badRequest("아이디 형식을 확인해 주세요.");
        }
        if (accounts.existsByLoginIdIgnoreCase(loginId)) {
            throw ApiException.conflict("이미 있는 아이디입니다.", Map.of("loginId", "이미 있는 아이디입니다."));
        }
        Profile profile = readProfile(body);
        String password = temporaryPassword();
        Account account = new Account(loginId, profile.name(), passwords.encode(password), profile.roleId());
        account.changeProfile(profile.name(), profile.email(), profile.roleId());
        link(account, body);
        accounts.save(account);
        delivery.deliver(loginId, profile.email(), password);
        return view(account);
    }

    AccountView update(String id, Map<String, Object> body, Long actorId) {
        Account account = find(id);
        requireChangeable(account, actorId);
        Profile profile = readProfile(body);
        if (!profile.roleId().equals(account.getRoleId())) {
            // 본인의 역할을 바꾸면 관리 화면에 다시 들어오지 못할 수 있다
            if (account.getId().equals(actorId)) {
                throw ApiException.conflict("본인의 역할은 바꿀 수 없습니다.");
            }
            requireAnotherAdmin(account, "마지막 관리자의 역할은 바꿀 수 없습니다.");
        }
        account.changeProfile(profile.name(), profile.email(), profile.roleId());
        link(account, body);
        return view(account);
    }

    AccountView setLocked(String id, boolean locked, Long actorId) {
        Account account = find(id);
        requireChangeable(account, actorId);
        if (locked) {
            if (account.getId().equals(actorId)) {
                throw ApiException.conflict("본인 계정은 잠글 수 없습니다.");
            }
            requireAnotherAdmin(account, "마지막 관리자는 잠글 수 없습니다.");
            refreshTokens.deleteByAccountId(account.getId());
        }
        account.changeLocked(locked);
        return view(account);
    }

    /** 임시 비밀번호를 새로 만들어 전달하고 로그인 중인 세션을 끊는다 */
    void resetPassword(String id, Long actorId) {
        Account account = find(id);
        requireChangeable(account, actorId);
        String password = temporaryPassword();
        account.changePassword(passwords.encode(password));
        refreshTokens.deleteByAccountId(account.getId());
        delivery.deliver(account.getLoginId(), account.getEmail(), password);
    }

    @Transactional(readOnly = true)
    public LoginRecords loginHistory(String id, Map<String, String> params, Long actorId) {
        ListQuery query = ListQuery.of(params, List.of());
        Account account = find(id);
        var page = history.findByAccountId(account.getId(),
                PageRequest.of(query.page() - 1, query.size(), Sort.by(Sort.Direction.DESC, "id")));
        // 체험 계정은 여럿이 함께 쓰므로 다른 방문자의 IP를 보여 주지 않는다
        boolean hidesIp = isDemo(actorId);
        return new LoginRecords(page.getContent().stream()
                .map(record -> new LoginRecord(record.getAt().toString(), hidesIp ? "비공개" : record.getIp(), record.isSuccess(), record.getReason()))
                .toList(), page.getTotalElements());
    }

    /** 계정에 연결할 직원을 고르는 목록(재직자) */
    @Transactional(readOnly = true)
    public List<EmployeeOption> employees() {
        return jdbc.sql("""
                select e.id, e.name, d.name from employee e join department d on d.id = e.department_id
                where e.status = 'active' order by d.sort_order, d.id, e.name, e.id""")
                .query((row, index) -> new EmployeeOption(row.getString(1), row.getString(2), row.getString(3)))
                .list();
    }

    /** employeeId를 보내지 않으면 그대로, 빈 글자면 연결을 푼다. 직원 한 명은 계정 하나에만 연결한다 */
    private void link(Account account, Map<String, Object> body) {
        if (!body.containsKey("employeeId")) {
            return;
        }
        String value = Inputs.text(body, "employeeId");
        if (value.isEmpty()) {
            account.linkEmployee(null);
            return;
        }
        // 연결한 직원이 퇴사한 뒤에도 계정의 다른 항목은 고칠 수 있어야 한다
        if (value.equals(Objects.toString(account.getEmployeeId(), ""))) {
            return;
        }
        Long employeeId = Inputs.id(value)
                .filter(id -> jdbc.sql("select count(*) from employee where id = ? and status = 'active'")
                        .param(id)
                        .query(Long.class)
                        .single() > 0)
                .orElseThrow(() -> ApiException.badRequest("연결할 직원을 골라 주세요."));
        if (accounts.findByEmployeeId(employeeId).filter(other -> !other.getId().equals(account.getId())).isPresent()) {
            String message = "다른 계정에 연결된 직원입니다.";
            throw ApiException.conflict(message, Map.of("employeeId", message));
        }
        account.linkEmployee(employeeId);
    }

    private record Profile(String name, String email, String roleId) {
    }

    private Profile readProfile(Map<String, Object> body) {
        String name = Inputs.text(body, "name");
        if (name.isEmpty() || Inputs.length(name) > 50) {
            throw ApiException.badRequest("이름을 확인해 주세요.");
        }
        String email = Inputs.text(body, "email");
        if (email.length() > 254 || !email.matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+")) {
            throw ApiException.badRequest("이메일을 확인해 주세요.");
        }
        String roleId = Inputs.text(body, "roleId");
        if (roles.find(roleId).isEmpty()) {
            throw ApiException.badRequest("역할을 골라 주세요.");
        }
        return new Profile(name, email, roleId);
    }

    /** 체험 관리자는 관리자 계정과 체험 계정을 바꾸지 못한다. 바꾸면 다른 사람이 로그인할 수 없게 된다 */
    private void requireChangeable(Account target, Long actorId) {
        boolean isProtected = target.getRoleId().equals(ADMIN_ROLE_ID) || demoAccounts.isShared(target.getLoginId());
        if (isProtected && isDemo(actorId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "체험 계정으로는 이 계정을 바꿀 수 없습니다.");
        }
    }

    private boolean isDemo(Long accountId) {
        return accounts.findById(accountId).map(actor -> demoAccounts.isShared(actor.getLoginId())).orElse(false);
    }

    private void requireAnotherAdmin(Account target, String message) {
        List<Account> admins = accounts.findByRoleIdAndLockedFalseOrderById(ADMIN_ROLE_ID);
        boolean isOnlyAdmin = admins.size() == 1 && admins.getFirst().getId().equals(target.getId());
        if (isOnlyAdmin) {
            throw ApiException.conflict(message);
        }
    }

    private String temporaryPassword() {
        StringBuilder password = new StringBuilder(PASSWORD_LENGTH);
        for (int index = 0; index < PASSWORD_LENGTH; index++) {
            password.append(PASSWORD_LETTERS.charAt(random.nextInt(PASSWORD_LETTERS.length())));
        }
        return password.toString();
    }

    private Account find(String id) {
        return Inputs.id(id)
                .flatMap(accounts::findById)
                .orElseThrow(() -> ApiException.notFound("계정을 찾을 수 없습니다."));
    }

    private AccountView view(Account account) {
        AuthService.RoleName role = roles.find(account.getRoleId())
                .map(found -> new AuthService.RoleName(found.id(), found.name()))
                .orElseGet(() -> new AuthService.RoleName("", "-"));
        return new AccountView(String.valueOf(account.getId()), account.getLoginId(), account.getName(), account.getEmail(), role,
                account.isLocked(), Objects.toString(account.getLastLoginAt(), null),
                Objects.toString(account.getEmployeeId(), ""));
    }
}
