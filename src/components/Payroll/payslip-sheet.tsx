import { usePayrollText } from '../../locales/payroll-text'
import { DEDUCTION_KEYS } from '../../types/payroll-types'
import type { Payslip } from '../../types/payroll-types'
import { translateLabel } from '../../i18n/translate-label'
import { getLocale } from '../../i18n/locale'
import { formatAmount, formatDay } from '../../utils/format-region'
import { PRINT_CLASS } from './print-style'

const EARNINGS = ['base', 'fixedOvertimePay', 'overtimePay', 'allowance', 'mealAllowance'] as const

/** 'YYYY-MM'을 화면 언어의 `2026년 11월`, `November 2026`로 바꾼다. 읽을 수 없으면 받은 글자 그대로다 */
function formatMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  if (year === undefined || monthNumber === undefined || Number.isNaN(year) || Number.isNaN(monthNumber)) return month
  return new Intl.DateTimeFormat(getLocale(), { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(year, monthNumber - 1, 1)),
  )
}

/** 값이 없으면 줄표로 보인다 */
const orDash = (value: string): string => (value === '' ? '-' : value)

/**
 * 급여 명세서 한 장. 지급 대상, 지급·공제 내역(왼쪽 지급, 오른쪽 공제), 합계, 맺음말 순서이며
 * 인쇄하면 이 종이 한 장만 남는다. 지급 항목이 공제 항목보다 적으면 빈 칸으로 맞춘다.
 */
export function PayslipSheet({ slip }: { slip: Payslip }) {
  const text = usePayrollText()
  const earnings = EARNINGS.map((key) => ({
    label: key === 'overtimePay' ? `${text(key)} (${slip.overtimeHours}h)` : text(key),
    amount: slip[key],
  }))
  const deductions = DEDUCTION_KEYS.map((key) => ({ label: text(key), amount: slip.deductions[key] }))
  const rowCount = Math.max(earnings.length, deductions.length)
  const departmentRank = [slip.department, slip.position]
    .filter((value) => value !== '')
    .map(translateLabel)
    .join(' / ')

  return (
    <article className={`${PRINT_CLASS} emp-slip`} aria-label={`${formatMonth(slip.month)} ${text('payslipTitle')}`}>
      <p className="emp-slip-company">{text('payslipCompany')}</p>
      <h2 className="emp-slip-title">
        {formatMonth(slip.month)} {text('payslipTitle')}
      </h2>

      <h3 className="emp-slip-heading">{text('payTarget')}</h3>
      <table className="emp-slip-table">
        <tbody>
          <tr>
            <th scope="row">{text('payeeName')}</th>
            <td>{slip.name}</td>
            <th scope="row">{text('joinedDate')}</th>
            <td>{slip.joinedAt === '' ? '-' : formatDay(slip.joinedAt)}</td>
          </tr>
          <tr>
            <th scope="row">{text('deptRank')}</th>
            <td>{orDash(departmentRank)}</td>
            <th scope="row">{text('payDate')}</th>
            <td>{slip.payDate === '' ? '-' : formatDay(slip.payDate)}</td>
          </tr>
          <tr>
            <th scope="row">{text('annualSalary')}</th>
            <td className="emp-num">{formatAmount(slip.annualSalary)}</td>
            <th scope="row">{text('overtimeHours')}</th>
            <td>{slip.overtimeHours}h</td>
          </tr>
        </tbody>
      </table>

      <h3 className="emp-slip-heading">{text('payItems')}</h3>
      <table className="emp-slip-table">
        <thead>
          <tr>
            <th scope="col">{text('earningItem')}</th>
            <th scope="col">{text('earningAmount')}</th>
            <th scope="col">{text('deductionItem')}</th>
            <th scope="col">{text('deductionAmount')}</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rowCount }, (_, index) => {
            const earning = earnings[index]
            const deduction = deductions[index]
            return (
              <tr key={index}>
                <th scope="row">{earning?.label ?? ''}</th>
                <td className="emp-num">{earning === undefined ? '' : formatAmount(earning.amount)}</td>
                <th scope="row">{deduction?.label ?? ''}</th>
                <td className="emp-num">{deduction === undefined ? '' : formatAmount(deduction.amount)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <table className="emp-slip-table emp-slip-total">
        <tbody>
          <tr>
            <th scope="row">{text('gross')}</th>
            <td className="emp-num">{formatAmount(slip.gross)}</td>
          </tr>
          <tr>
            <th scope="row">{text('totalDeduction')}</th>
            <td className="emp-num">{formatAmount(slip.totalDeduction)}</td>
          </tr>
          <tr>
            <th scope="row">{text('net')}</th>
            <td className="emp-num">
              <strong>{formatAmount(slip.net)}</strong>
            </td>
          </tr>
        </tbody>
      </table>

      <p className="emp-slip-thanks">{text('payslipThanks')}</p>
      <p className="emp-slip-sign">{text('payslipCeo')}</p>
    </article>
  )
}
