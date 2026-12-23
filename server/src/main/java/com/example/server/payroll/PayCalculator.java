package com.example.server.payroll;

import com.example.server.payroll.PayrollTypes.CompanyShare;
import com.example.server.payroll.PayrollTypes.Deductions;
import com.example.server.payroll.PayrollTypes.Edit;
import com.example.server.payroll.PayrollTypes.Line;
import com.example.server.payroll.PayrollTypes.Wage;
import java.util.Map;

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
        long gross = base + fixedOvertimePay + overtimePay + wage.allowance();
        Deductions deductions = deductions(gross, rates, edit.deductions());
        CompanyShare company = new CompanyShare(deductions.pension(), deductions.health(), deductions.care(),
                percent(gross, rates.get("companyEmployment")), percent(gross, rates.get("accident")));
        return new Line(userId, name, wage.type(), wage.annualSalary(), "", "", "", payDate, base, fixedOvertimePay, hours, overtimePay, wage.allowance(), gross,
                deductions, deductions.total(), gross - deductions.total(), company, company.total(), edit);
    }

    private static Deductions deductions(long gross, Map<String, Double> rates, Map<String, Long> edited) {
        long health = deduction("health", gross, rates, edited);
        long incomeTax = deduction("incomeTax", gross, rates, edited);
        return new Deductions(deduction("pension", gross, rates, edited), health, deduction("care", health, rates, edited),
                deduction("employment", gross, rates, edited), incomeTax, deduction("localTax", incomeTax, rates, edited));
    }

    private static long deduction(String key, long from, Map<String, Double> rates, Map<String, Long> edited) {
        Long fixed = edited.get(key);
        return fixed != null ? fixed : percent(from, rates.get(key));
    }

    private static long percent(long from, double rate) {
        return won(from * rate / 100);
    }

    /** 원 아래를 버린다. 소수 계산의 오차로 1원이 줄지 않게 아주 작은 값을 더한다 */
    private static long won(double value) {
        return (long) Math.floor(value + 1e-6);
    }
}
