import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '../Header'
import { usePayrollText } from '../../locales/payroll-text'
import type { Voucher } from '../../types/payroll-types'
import { PRINT_CLASS, PRINT_STYLE } from '../../components/Payroll'
import { usePayrollApi } from '../../hooks/usePayroll'
import { formatAmount, formatDay } from '../../utils/format-region'
import { currentMonthKey as currentMonth } from '../../utils/date-key'
import { TableHead } from '../../components/TableHead'
import { PAYROLL_KEY } from '../../configs/query-keys'

const COLUMNS = ['account', 'detail', 'debit', 'credit'] as const
const EMPLOYEE_COLUMNS = ['employee', 'gross', 'totalDeduction', 'net', 'companyInsurance'] as const

/** 급여 전표: 마감한 달의 직원별 받는 금액과 차변, 대변을 보여 준다. 회계 장부에 옮겨 적을 때 쓴다 */
export function VoucherPage() {
  const text = usePayrollText()
  const api = usePayrollApi()
  const [month, setMonth] = useState(() => currentMonth())
  const query = useQuery({
    queryKey: [...PAYROLL_KEY, 'voucher', month],
    queryFn: ({ signal }) => api.voucher(month, signal),
    enabled: month !== '',
  })
  const voucher = query.data

  return (
    <section aria-labelledby="voucher-title">
      <PageHeader titleId="voucher-title" title={text('voucherTitle')} />
      <div className="emp-toolbar">
        <label>
          {text('month')} <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>
      </div>
      {query.isPending && <p role="status">{text('loading')}</p>}
      {query.isError && <p role="alert">{text('loadFailed')}</p>}
      {voucher === null && <p className="emp-empty">{text('emptyVoucher')}</p>}
      {voucher !== null && voucher !== undefined && (
        <>
          <style>{PRINT_STYLE}</style>
          <div className="emp-actions">
            <button type="button" onClick={() => window.print()}>
              {text('print')}
            </button>
          </div>
          <div className={`${PRINT_CLASS} emp-table-wrap`}>
            <EmployeeAmounts employees={voucher.employees} />
            <table>
              <caption>
                {text('voucherTitle')} · {formatDay(voucher.date)} · {text('headcount')} {voucher.headcount}
              </caption>
              <TableHead columns={COLUMNS} text={text} />
              <tbody>
                {voucher.entries.map((entry) => (
                  <tr key={`${entry.account}-${entry.detail}`}>
                    <td>{entry.account}</td>
                    <td>{entry.detail}</td>
                    <td className="emp-num">{entry.debit === 0 ? '' : formatAmount(entry.debit)}</td>
                    <td className="emp-num">{entry.credit === 0 ? '' : formatAmount(entry.credit)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" colSpan={2}>
                    {text('sum')}
                  </th>
                  <td className="emp-num">{formatAmount(voucher.totalDebit)}</td>
                  <td className="emp-num">{formatAmount(voucher.totalCredit)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </section>
  )
}

/** 직원별로 실제 받는 금액. 회사 부담 4대 보험은 직원이 받는 금액에서 빼지 않는다 */
function EmployeeAmounts({ employees }: { employees: Voucher['employees'] }) {
  const text = usePayrollText()
  return (
    <table>
      <caption>{text('employeeAmounts')}</caption>
      <TableHead columns={EMPLOYEE_COLUMNS} text={text} />
      <tbody>
        {employees.map((employee) => (
          <tr key={employee.userId}>
            <th scope="row">{employee.name}</th>
            <td className="emp-num">{formatAmount(employee.gross)}</td>
            <td className="emp-num">{formatAmount(employee.totalDeduction)}</td>
            <td className="emp-num">
              <strong>{formatAmount(employee.net)}</strong>
            </td>
            <td className="emp-num">{formatAmount(employee.companyTotal)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
