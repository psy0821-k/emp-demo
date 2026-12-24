package com.example.server.payroll;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.time.YearMonth;
import java.util.List;
import tools.jackson.databind.json.JsonMapper;

/** 법령과 고시가 정한 금액. 목 서버(statutory-rules.ts)와 같은 값이며, 바뀌면 함께 고친다 */
final class StatutoryRules {

    /** 식대 비과세 월 한도 */
    static final long MEAL_EXEMPT_LIMIT = 200_000;

    /** 국민연금 기준소득월액 하한, 상한. 2026년 7월분부터 바뀐다 */
    private static final YearMonth PENSION_CHANGE = YearMonth.of(2026, 7);
    private static final long[] PENSION_BEFORE = {400_000, 6_370_000};
    private static final long[] PENSION_AFTER = {410_000, 6_590_000};

    /** 건강보험 보수월액보험료 본인 부담 하한, 상한(고시의 총액 20,160원과 9,183,480원의 절반) */
    private static final long HEALTH_MIN = 10_080;
    private static final long HEALTH_MAX = 4_591_740;

    /** 간이세액표 한 줄: 이상, 미만(천원), 공제대상가족 1~11명의 세액. 마지막 줄은 10,000천원의 세액이다 */
    private static final List<long[]> TAX_ROWS = load();
    private static final long TABLE_TOP = 10_000_000;
    private static final int TABLE_DEPENDENTS = 11;

    private record Table(String source, List<long[]> rows) {
    }

    private StatutoryRules() {
    }

    static long pensionBase(long taxable, YearMonth month) {
        long[] range = month.isBefore(PENSION_CHANGE) ? PENSION_BEFORE : PENSION_AFTER;
        return Math.clamp(taxable / 1_000 * 1_000, range[0], range[1]);
    }

    static long healthPremium(long calculated) {
        return Math.clamp(calculated, HEALTH_MIN, HEALTH_MAX);
    }

    /** 간이세액표의 세액. children은 8세 이상 20세 이하 자녀 수다 */
    static long incomeTax(long taxable, int dependents, int children) {
        long tax = taxable > TABLE_TOP ? aboveTable(taxable, dependents) : inTable(taxable, dependents);
        return Math.max(tax - childCredit(children), 0);
    }

    private static long childCredit(int children) {
        return switch (children) {
            case 0 -> 0;
            case 1 -> 20_830;
            default -> 45_830 + (children - 2) * 33_330L;
        };
    }

    private static long inTable(long taxable, int dependents) {
        if (taxable == TABLE_TOP) {
            return column(TAX_ROWS.getLast(), dependents);
        }
        long thousands = taxable / 1_000;
        return TAX_ROWS.stream()
                .filter(row -> thousands >= row[0] && thousands < row[1])
                .findFirst()
                .map(row -> column(row, dependents))
                .orElse(0L);
    }

    /** 11명을 넘으면 11명 세액에서 (10명 - 11명)을 넘는 사람 수만큼 뺀다 */
    private static long column(long[] row, int dependents) {
        if (dependents <= TABLE_DEPENDENTS) {
            return row[dependents + 1];
        }
        long eleven = row[TABLE_DEPENDENTS + 1];
        long step = row[TABLE_DEPENDENTS] - eleven;
        return Math.max(eleven - step * (dependents - TABLE_DEPENDENTS), 0);
    }

    /** 10,000천원 초과: 10,000천원의 세액에 구간별 금액을 더한다. 나눗셈은 마지막에 해 오차를 없앤다 */
    private static long aboveTable(long taxable, int dependents) {
        long base = column(TAX_ROWS.getLast(), dependents);
        if (taxable <= 14_000_000) {
            return base + (taxable - 10_000_000) * 98 * 35 / 10_000 + 25_000;
        }
        if (taxable <= 28_000_000) {
            return base + 1_397_000 + (taxable - 14_000_000) * 98 * 38 / 10_000;
        }
        if (taxable <= 30_000_000) {
            return base + 6_610_600 + (taxable - 28_000_000) * 98 * 40 / 10_000;
        }
        if (taxable <= 45_000_000) {
            return base + 7_394_600 + (taxable - 30_000_000) * 40 / 100;
        }
        if (taxable <= 87_000_000) {
            return base + 13_394_600 + (taxable - 45_000_000) * 42 / 100;
        }
        return base + 31_034_600 + (taxable - 87_000_000) * 45 / 100;
    }

    private static List<long[]> load() {
        try (InputStream stream = StatutoryRules.class.getResourceAsStream("/income-tax-table.json")) {
            return JsonMapper.shared().readValue(stream, Table.class).rows();
        } catch (IOException exception) {
            throw new UncheckedIOException(exception);
        }
    }
}
