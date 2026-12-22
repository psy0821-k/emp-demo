import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '../Header'
import { usePayrollText } from '../../locales/payroll-text'
import { PayslipSheet, PRINT_STYLE } from '../../components/Payroll'
import { usePayrollApi } from '../../hooks/usePayroll'
import { printAsPdf } from '../../utils/print-as-pdf'
import { PAYROLL_KEY } from '../../configs/query-keys'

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
            <button type="button" onClick={() => printAsPdf(`${text('payslipTitle')}_${selected.month}_${selected.name}`)}>
              {text('savePdf')}
            </button>
            <button type="button" onClick={() => window.print()}>
              {text('print')}
            </button>
            <small>{text('pdfHelp')}</small>
          </div>
          <PayslipSheet slip={selected} />
        </>
      )}
    </section>
  )
}
