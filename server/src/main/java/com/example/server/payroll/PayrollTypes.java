package com.example.server.payroll;

import java.util.List;
import java.util.Map;

/** 급여의 값. 금액은 원 단위 정수다 */
final class PayrollTypes {

    /** standard는 기본급, inclusive(포괄임금제)는 초과 수당이 포함된 월 총액 */
    record Wage(String type, long amount, double includedHours, long allowance) {
    }

    record Edit(Double overtimeHours, Map<String, Long> deductions) {

        static final Edit NONE = new Edit(null, Map.of());
    }

    record Deductions(long pension, long health, long care, long employment, long incomeTax, long localTax) {

        long total() {
            return pension + health + care + employment + incomeTax + localTax;
        }
    }

    /** 회사가 부담하는 4대 보험 */
    record CompanyShare(long pension, long health, long care, long employment, long accident) {

        long total() {
            return pension + health + care + employment + accident;
        }
    }

    record Line(String userId, String name, String wageType, long base, long fixedOvertimePay, double overtimeHours,
            long overtimePay, long allowance, long gross, Deductions deductions, long totalDeduction, long net,
            CompanyShare company, long companyTotal, Edit edit) {
    }

    record Ledger(boolean isClosed, List<Line> lines, List<String> unsetNames) {
    }

    private PayrollTypes() {
    }
}
