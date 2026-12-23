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
            "employment", 0.9, "incomeTax", 3.0, "localTax", 10.0, "companyEmployment", 1.15, "accident", 1.47);
    private static final Wage STANDARD = new Wage("standard", 25_080_000, 2_090_000, 0, 0);
    private static final Wage INCLUSIVE = new Wage("inclusive", 28_680_000, 2_390_000, 20, 0);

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
        Wage wage = new Wage("standard", 24_000_000, 2_000_000, 0, 0);
        assertThat(line(wage, Edit.NONE, 1).overtimePay()).isEqualTo(14_354);
    }

    @Test
    void derivesCareAndLocalTaxFromEditedAmounts() {
        Line line = line(STANDARD, new Edit(null, Map.of("health", 100_000L, "incomeTax", 50_000L)), 0);
        assertThat(line.deductions().care()).isEqualTo(13_140);
        assertThat(line.deductions().localTax()).isEqualTo(5_000);
    }
}
