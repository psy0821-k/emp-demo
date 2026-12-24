package com.example.server.payroll;

import static org.assertj.core.api.Assertions.assertThat;

import com.example.server.payroll.PayrollTypes.Edit;
import com.example.server.payroll.PayrollTypes.Line;
import com.example.server.payroll.PayrollTypes.Wage;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** 급여 계산 규칙(DB 없이) */
class PayCalculatorTests {

    private static final Map<String, Double> RATES = Map.of("pension", 4.75, "health", 3.595, "care", 13.14,
            "employment", 0.9, "localTax", 10.0, "companyEmployment", 1.15, "accident", 1.47);
    private static final Wage STANDARD = new Wage("standard", 25_080_000, 2_090_000, 0, 0, 0, 1, 0);
    private static final Wage INCLUSIVE = new Wage("inclusive", 28_680_000, 2_390_000, 20, 0, 0, 1, 0);

    private static Line line(Wage wage, Edit edit, double workedOvertime) {
        return PayCalculator.line("1", "직원", wage, edit, workedOvertime, RATES, "2027-01-25");
    }

    @Test
    void paysOvertimeOnBaseSalary() {
        assertThat(line(STANDARD, Edit.NONE, 10).overtimePay()).isEqualTo(150_000);
    }

    @Test
    void splitsInclusiveWage() {
        Line line = line(INCLUSIVE, Edit.NONE, 20);
        assertThat(line.fixedOvertimePay()).isEqualTo(300_000);
        assertThat(line.base()).isEqualTo(2_090_000);
        assertThat(line.overtimePay()).isZero();
    }

    @Test
    void paysOnlyHoursBeyondIncluded() {
        assertThat(line(INCLUSIVE, Edit.NONE, 25).overtimePay()).isEqualTo(75_000);
        assertThat(line(INCLUSIVE, Edit.NONE, 10).gross()).isEqualTo(2_390_000);
    }

    @Test
    void prefersEnteredOvertimeHours() {
        Line line = line(STANDARD, new Edit(0.0, Map.of()), 10);
        assertThat(line.overtimeHours()).isZero();
        assertThat(line.overtimePay()).isZero();
    }

    @Test
    void dropsBelowOneWon() {
        Wage wage = new Wage("standard", 24_000_000, 2_000_000, 0, 0, 0, 1, 0);
        assertThat(line(wage, Edit.NONE, 1).overtimePay()).isEqualTo(14_354);
    }

    @Test
    void derivesCareAndLocalTaxFromEditedAmounts() {
        Line line = line(STANDARD, new Edit(null, Map.of("health", 100_000L, "incomeTax", 50_000L)), 0);
        assertThat(line.deductions().care()).isEqualTo(13_140);
        assertThat(line.deductions().localTax()).isEqualTo(5_000);
    }

    private static Wage monthly(long amount, long mealAllowance, int dependents, int children) {
        return new Wage("standard", amount * 12, amount, 0, 0, mealAllowance, dependents, children);
    }

    private static long incomeTax(long amount, int dependents, int children) {
        return line(monthly(amount, 0, dependents, children), Edit.NONE, 0).deductions().incomeTax();
    }

    @Test
    void readsIncomeTaxFromSimplifiedTable() {
        assertThat(incomeTax(3_000_000, 1, 0)).isEqualTo(74_350);
        assertThat(incomeTax(3_019_999, 3, 0)).isEqualTo(31_940);
        assertThat(incomeTax(3_000_000, 3, 1)).isEqualTo(11_110);
        assertThat(incomeTax(3_000_000, 3, 2)).isZero();
        assertThat(incomeTax(700_000, 1, 0)).isZero();
    }

    @Test
    void addsFormulaAboveTenMillion() {
        assertThat(incomeTax(10_000_000, 1, 0)).isEqualTo(1_507_400);
        // 1,507,400 + 4,000,000 × 98% × 35% + 25,000
        assertThat(incomeTax(14_000_000, 1, 0)).isEqualTo(2_904_400);
        // 1,507,400 + 31,034,600 + 13,000,000 × 45%
        assertThat(incomeTax(100_000_000, 1, 0)).isEqualTo(38_392_000);
    }

    @Test
    void extrapolatesBeyondElevenDependents() {
        // 11명 960,840 - (10명 990,840 - 960,840) × 1
        assertThat(incomeTax(10_000_000, 12, 0)).isEqualTo(930_840);
    }

    @Test
    void excludesMealAllowanceUpToLimitFromTaxablePay() {
        Line line = line(monthly(3_000_000, 250_000, 1, 0), Edit.NONE, 0);
        assertThat(line.gross()).isEqualTo(3_250_000);
        // 과세 금액 3,050,000원
        assertThat(line.deductions().pension()).isEqualTo(144_875);
        assertThat(line.deductions().incomeTax()).isEqualTo(77_770);
    }

    @Test
    void capsPensionByPaymentMonth() {
        Wage high = monthly(20_000_000, 0, 1, 0);
        assertThat(line(high, Edit.NONE, "2026-06-25").deductions().pension()).isEqualTo(302_575);
        assertThat(line(high, Edit.NONE, "2026-07-25").deductions().pension()).isEqualTo(313_025);
        Wage low = monthly(300_000, 0, 1, 0);
        assertThat(line(low, Edit.NONE, "2026-07-25").deductions().pension()).isEqualTo(19_475);
    }

    @Test
    void capsHealthPremiumAtBothEnds() {
        assertThat(line(monthly(200_000_000, 0, 1, 0), Edit.NONE, 0).deductions().health()).isEqualTo(4_591_740);
        assertThat(line(monthly(200_000, 0, 1, 0), Edit.NONE, 0).deductions().health()).isEqualTo(10_080);
    }

    private static Line line(Wage wage, Edit edit, String payDate) {
        return PayCalculator.line("1", "직원", wage, edit, 0, RATES, payDate);
    }
}
