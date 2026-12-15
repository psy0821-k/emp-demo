import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '../Header'
import { usePayrollText } from '../../payroll/payroll-text'
import { DEDUCTION_KEYS } from '../../payroll/payroll-types'
import type { Payslip } from '../../payroll/payroll-types'
import { PRINT_CLASS, PRINT_STYLE } from '../../payroll/print-style'
import { usePayrollApi } from '../../hooks/usePayroll'
import { formatAmount } from '../../region/format-region'
import { PAYROLL_KEY } from '../../configs/query-keys'

const EARNINGS = ['base', 'fixedOvertimePay', 'overtimePay', 'allowance'] as const

/** 내 급여 명세서: 마감된 달만 보인다. 브라우저 인쇄로 출력하거나 PDF로 저장한다 */
export function PayslipPage() {
  const text = usePayrollText()
  const api = usePayrollApi()
  const slips = useQuery({ queryKey: [...PAYROLL_KEY, 'payslips'], queryFn: ({ signal }) => api.payslips(signal) })
  const [month, setMonth] = useState('')
  const selected = slips.data?.find((slip) => slip.month === month) ?? slips.data?.[0]

  return (
    <section aria-labelledby="payslip-title">
      <PageHeader titleId="payslip-title" title={text('payslipTitle')} />
      {slips.isPending && <p role="status">{text('loading')}</p>}
      {slips.isError && <p role="alert">{text('loadFailed')}</p>}
      {slips.data?.length === 0 && <p className="emp-empty">{text('emptyPayslip')}</p>}
      {slips.data !== undefined && selected !== undefined && (
        <>
          <style>{PRINT_STYLE}</style>
          <div className="emp-toolbar">
            <label>
              {text('month')}{' '}
              <select value={selected.month} onChange={(event) => setMonth(event.target.value)}>
                {slips.data.map((slip) => (
                  <option key={slip.month} value={slip.month}>
                    {slip.month}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={() => window.print()}>
              {text('print')}
            </button>
          </div>
          <PayslipSheet slip={selected} />
        </>
      )}
    </section>
  )
}

function PayslipSheet({ slip }: { slip: Payslip }) {
  const text = usePayrollText()
  const rows = [
    ...EARNINGS.map((key) => [text(key), slip[key]] as const),
    [text('gross'), slip.gross] as const,
    ...DEDUCTION_KEYS.map((key) => [text(key), -slip.deductions[key]] as const),
    [text('totalDeduction'), -slip.totalDeduction] as const,
    [text('net'), slip.net] as const,
  ]
  return (
    <table className={`${PRINT_CLASS} emp-slip`}>
      <caption>
        {slip.month} {text('payslipTitle')} · {slip.name} · {text('overtimeHours')} {slip.overtimeHours}
        <br />
        {text('net')} <strong>{formatAmount(slip.net)}</strong>
      </caption>
      <tbody>
        {rows.map(([label, amount]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td className="emp-num">{formatAmount(amount)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
