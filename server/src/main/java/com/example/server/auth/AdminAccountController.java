package com.example.server.auth;

import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin-accounts")
public class AdminAccountController {

    private static final String PAGE_ID = "admin-accounts";

    private final AdminAccountService accounts;
    private final Access access;

    AdminAccountController(AdminAccountService accounts, Access access) {
        this.accounts = accounts;
        this.access = access;
    }

    @GetMapping("/roles")
    List<AuthService.RoleName> roles() {
        access.require(PAGE_ID, Action.READ);
        return accounts.roles();
    }

    @GetMapping("/employees")
    List<AdminAccountService.EmployeeOption> employees() {
        access.require(PAGE_ID, Action.READ);
        return accounts.employees();
    }

    @GetMapping
    AdminAccountService.Accounts list(@RequestParam Map<String, String> params) {
        access.require(PAGE_ID, Action.READ);
        return accounts.list(params);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    AccountView create(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        return accounts.create(body);
    }

    @PatchMapping("/{id}")
    AccountView update(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        return accounts.update(id, body, access.currentAccount().getId());
    }

    @PostMapping("/{id}/lock")
    AccountView lock(@PathVariable String id) {
        access.require(PAGE_ID, Action.UPDATE);
        return accounts.setLocked(id, true, access.currentAccount().getId());
    }

    @PostMapping("/{id}/unlock")
    AccountView unlock(@PathVariable String id) {
        access.require(PAGE_ID, Action.UPDATE);
        return accounts.setLocked(id, false, access.currentAccount().getId());
    }

    @PostMapping("/{id}/reset-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void resetPassword(@PathVariable String id) {
        access.require(PAGE_ID, Action.UPDATE);
        accounts.resetPassword(id, access.currentAccount().getId());
    }

    @GetMapping("/{id}/login-history")
    AdminAccountService.LoginRecords loginHistory(@PathVariable String id, @RequestParam Map<String, String> params) {
        access.require(PAGE_ID, Action.READ);
        return accounts.loginHistory(id, params, access.currentAccount().getId());
    }
}
