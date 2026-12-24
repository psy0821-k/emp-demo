package com.example.server.payroll;

import java.util.List;
import java.util.Map;

/** 급여의 값. 금액은 원 단위 정수다 */
final class PayrollTypes {

    /** mealAllowance는 식대, dependents는 본인을 포함한 공제대상가족 수, children은 8~20세 자녀 수다. amount는 연봉 ÷ 12(원 아래 버림)다. standard는 기본급, inclusive(포괄임금제)는 초과 수당이 포함된 월 총액 */
    record Wage(String type, long annualSalary, long amount, double includedHours, long allowance,
            long mealAllowance, int dependents, int children) {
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

    /** 소속, 직급, 입사일은 계정에 연결한 직원 정보이며, 연결이 없으면 빈 글자다 */
    record Line(String userId, String name, String wageType, long annualSalary, String department, String position,
            String joinedAt, String payDate, long base, long fixedOvertimePay, double overtimeHours, long overtimePay, long allowance, long mealAllowance, long gross, Deductions deductions, long totalDeduction, long net,
            CompanyShare company, long companyTotal, Edit edit) {

        Line withProfile(PayrollStore.Profile profile) {
            return new Line(userId, name, wageType, annualSalary, profile.department(), profile.position(),
                    profile.joinedAt(), payDate, base, fixedOvertimePay, overtimeHours, overtimePay, allowance, mealAllowance, gross,
                    deductions, totalDeduction, net, company, companyTotal, edit);
        }
    }

    record Ledger(boolean isClosed, List<Line> lines, List<String> unsetNames) {
    }

    private PayrollTypes() {
    }
}
