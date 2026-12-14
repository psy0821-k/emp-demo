package com.example.server.payroll;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.payroll.PayrollTypes.Ledger;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/payroll")
public class PayrollController {

    private static final String LEDGER = "payroll";
    private static final String SETTINGS = "payroll-settings";

    private final PayrollService payroll;
    private final Access access;

    PayrollController(PayrollService payroll, Access access) {
        this.payroll = payroll;
        this.access = access;
    }

    @GetMapping("/ledger")
    Ledger ledger(@RequestParam(required = false) String month) {
        access.require(LEDGER, Action.READ);
        return payroll.ledger(month);
    }

    @PutMapping("/ledger/{month}/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void editLine(@PathVariable String month, @PathVariable String userId, @RequestBody Map<String, Object> body) {
        access.require(LEDGER, Action.UPDATE);
        payroll.editLine(month, userId, body);
    }

    @PostMapping("/ledger/{month}/close")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void close(@PathVariable String month) {
        access.require(LEDGER, Action.UPDATE);
        payroll.close(month);
    }

    @PostMapping("/ledger/{month}/reopen")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void reopen(@PathVariable String month) {
        access.require(LEDGER, Action.UPDATE);
        payroll.reopen(month);
    }

    @GetMapping("/settings")
    PayrollService.Settings settings() {
        access.require(SETTINGS, Action.READ);
        return payroll.settings();
    }

    @PutMapping("/settings/rates")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void setRates(@RequestBody Map<String, Object> body) {
        access.require(SETTINGS, Action.UPDATE);
        payroll.setRates(body);
    }

    @PutMapping("/settings/wages/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void setWage(@PathVariable String userId, @RequestBody Map<String, Object> body) {
        access.require(SETTINGS, Action.UPDATE);
        payroll.setWage(userId, body);
    }

    @GetMapping("/voucher")
    PayrollService.VoucherBody voucher(@RequestParam(required = false) String month) {
        access.require("payroll-voucher", Action.READ);
        return payroll.voucher(month);
    }

    @GetMapping("/payslips")
    List<PayrollService.Payslip> payslips() {
        access.require("payroll-payslips", Action.READ);
        return payroll.payslips(access.currentAccount().getId());
    }
}
