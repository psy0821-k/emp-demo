package com.example.server.accounting;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/accounting")
public class AccountingController {

    private static final String PAGE_ID = "accounting";

    private final AccountingService accounting;
    private final Access access;

    AccountingController(AccountingService accounting, Access access) {
        this.accounting = accounting;
        this.access = access;
    }

    @GetMapping("/accounts")
    List<AccountingService.Account> accounts() {
        access.require(PAGE_ID, Action.READ);
        return accounting.accounts();
    }

    @GetMapping("/journals")
    List<AccountingService.Journal> journals(@RequestParam(required = false) String month) {
        access.require(PAGE_ID, Action.READ);
        return accounting.journals(month);
    }

    @PostMapping("/journals")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void write(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        accounting.write(body);
    }

    @GetMapping("/trial-balance")
    AccountingService.TrialBalance trialBalance(@RequestParam(required = false) String month) {
        access.require(PAGE_ID, Action.READ);
        return accounting.trialBalance(month);
    }

    @GetMapping("/accounts/{code}/ledger")
    AccountingService.AccountLedger ledger(@PathVariable String code, @RequestParam(required = false) String month) {
        access.require(PAGE_ID, Action.READ);
        return accounting.ledger(code, month);
    }
}
