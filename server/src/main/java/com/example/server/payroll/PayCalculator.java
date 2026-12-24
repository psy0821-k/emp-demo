package com.example.server.payroll;

import com.example.server.payroll.PayrollTypes.CompanyShare;
import com.example.server.payroll.PayrollTypes.Deductions;
import com.example.server.payroll.PayrollTypes.Edit;
import com.example.server.payroll.PayrollTypes.Line;
import com.example.server.payroll.PayrollTypes.Wage;
import java.time.YearMonth;
import java.util.Map;
import java.util.function.LongSupplier;

/** 한 사람의 한 달 급여 계산. 목 서버(payroll-logic.ts)와 같은 식이다 */
final class PayCalculator {

    /** 월 소정 근로 시간과 초과 근무 가산율 */
    private static final int MONTHLY_HOURS = 209;
    private static final double OVERTIME_RATE = 1.5;

    private PayCalculator() {
    }

    static Line line(String userId, String name, Wage wage, Edit edit, double workedOvertime, Map<String, Double> rates,
            String payDate) {
        double hours = edit.overtimeHours() != null ? edit.overtimeHours() : workedOvertime;
        long base = wage.amount();
        long fixedOvertimePay = 0;
        long overtimePay;
        if (wage.type().equals("standard")) {
            overtimePay = won(wage.amount() * hours * OVERTIME_RATE / MONTHLY_HOURS);
        } else {
            // 총액 = 시급 × (209 + 포함 시간 × 1.5)
            double hourly = wage.amount() / (MONTHLY_HOURS + wage.includedHours() * OVERTIME_RATE);
            fixedOvertimePay = won(hourly * wage.includedHours() * OVERTIME_RATE);
            base = wage.amount() - fixedOvertimePay;
            overtimePay = won(hourly * Math.max(hours - wage.includedHours(), 0) * OVERTIME_RATE);
        }
        long gross = base + fixedOvertimePay + overtimePay + wage.allowance() + wage.mealAllowance();
        // 식대는 한도까지 소득세와 4대 보험을 매기지 않는다
        long taxable = gross - Math.min(wage.mealAllowance(), StatutoryRules.MEAL_EXEMPT_LIMIT);
        Deductions deductions = deductions(taxable, wage, YearMonth.parse(payDate.substring(0, 7)), rates, edit.deductions());
        CompanyShare company = new CompanyShare(deductions.pension(), deductions.health(), deductions.care(),
                percent(taxable, rates.get("companyEmployment")), percent(taxable, rates.get("accident")));
        return new Line(userId, name, wage.type(), wage.annualSalary(), "", "", "", payDate, base, fixedOvertimePay, hours, overtimePay, wage.allowance(), wage.mealAllowance(), gross,
                deductions, deductions.total(), gross - deductions.total(), company, company.total(), edit);
    }

    private static Deductions deductions(long taxable, Wage wage, YearMonth month, Map<String, Double> rates,
            Map<String, Long> edited) {
        long pension = deduction("pension", edited,
                () -> percent(StatutoryRules.pensionBase(taxable, month), rates.get("pension")));
        long health = deduction("health", edited,
                () -> StatutoryRules.healthPremium(percent(taxable, rates.get("health"))));
        long incomeTax = deduction("incomeTax", edited,
                () -> StatutoryRules.incomeTax(taxable, wage.dependents(), wage.children()));
        return new Deductions(pension, health, deduction("care", edited, () -> percent(health, rates.get("care"))),
                deduction("employment", edited, () -> percent(taxable, rates.get("employment"))), incomeTax,
                deduction("localTax", edited, () -> percent(incomeTax, rates.get("localTax"))));
    }

    /** 담당자가 고친 값이 있으면 그 값, 없으면 계산한 값 */
    private static long deduction(String key, Map<String, Long> edited, LongSupplier calculated) {
        Long fixed = edited.get(key);
        return fixed != null ? fixed : calculated.getAsLong();
    }

    private static long percent(long from, double rate) {
        return won(from * rate / 100);
    }

    /** 원 아래를 버린다. 소수 계산의 오차로 1원이 줄지 않게 아주 작은 값을 더한다 */
    private static long won(double value) {
        return (long) Math.floor(value + 1e-6);
    }
}
