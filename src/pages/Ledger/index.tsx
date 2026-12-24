import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../components/Badge'
import { LineEditForm } from '../../components/Payroll'
import { usePayrollText } from '../../locales/payroll-text'
import { usePayrollAction, usePayrollApi } from '../../hooks/usePayroll'
import { formatAmount } from '../../utils/format-region'
import { currentMonthKey as currentMonth } from '../../utils/date-key'
import { TableHead } from '../../components/TableHead'
import { PAYROLL_KEY } from '../../configs/query-keys'

const COLUMNS = [
  'employee',
  'wageType',
  'base',
  'fixedOvertimePay',
  'overtimeHours',
  'overtimePay',
  'allowance',
  'mealAllowance',
  'gross',
  'totalDeduction',
  'net',
  'companyInsurance',
] as const
const WAGE_KEYS = { standard: 'wageStandard', inclusive: 'wageInclusive' } as const

/** 급여 대장: 한 달의 전 직원 급여, 직원별 수정, 마감과 마감 취소. canEdit는 표시용이며 서버가 권한을 검증한다 */
export function LedgerPage({ canEdit }: { canEdit: boolean }) {
  const text = usePayrollText()
  const api = usePayrollApi()
  const [month, setMonth] = useState(() => currentMonth())
  const [editingId, setEditingId] = useState('')
  const ledger = useQuery({
    queryKey: [...PAYROLL_KEY, 'ledger', month],
    queryFn: ({ signal }) => api.ledger(month, signal),
    enabled: month !== '',
  })
  const action = usePayrollAction()
  const data = ledger.data
  const canChange = canEdit && data !== undefined && !data.isClosed
  const editing = canChange ? data.lines.find((line) => line.userId === editingId) : undefined

  return (
    <section aria-labelledby="ledger-title">
      <PageHeader titleId="ledger-title" title={text('ledgerTitle')} />
      <p className="emp-notice">{text('sampleRateNotice')}</p>
      <div className="emp-toolbar">
        <label>
          {text('month')}{' '}
          <input
            type="month"
            value={month}
            onChange={(event) => {
              setMonth(event.target.value)
              setEditingId('')
            }}
          />
        </label>
        {data !== undefined && <StatusBadge tone={data.isClosed ? 'ok' : 'info'}>{text(data.isClosed ? 'closed' : 'open')}</StatusBadge>}
      </div>
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {ledger.isPending && <p role="status">{text('loading')}</p>}
      {ledger.isError && <p role="alert">{text('loadFailed')}</p>}
      {data !== undefined && (
        <>
          {data.unsetNames.length > 0 && (
            <p>
              {text('unsetWage')} {data.unsetNames.join(', ')}
            </p>
          )}
          {data.lines.length === 0 ? (
            <p className="emp-empty">{text('emptyLedger')}</p>
          ) : (
            <div className="emp-table-wrap">
              <table>
                <TableHead columns={COLUMNS} text={text}>
                  {canChange && <th scope="col">{text('edit')}</th>}
                </TableHead>
                <tbody>
                  {data.lines.map((line) => (
                    <tr key={line.userId}>
                      <th scope="row">{line.name}</th>
                      <td>{text(WAGE_KEYS[line.wageType])}</td>
                      <td className="emp-num">{formatAmount(line.base)}</td>
                      <td className="emp-num">{formatAmount(line.fixedOvertimePay)}</td>
                      <td className="emp-num">{line.overtimeHours}</td>
                      <td className="emp-num">{formatAmount(line.overtimePay)}</td>
                      <td className="emp-num">{formatAmount(line.allowance)}</td>
                      <td className="emp-num">{formatAmount(line.mealAllowance)}</td>
                      <td className="emp-num">{formatAmount(line.gross)}</td>
                      <td className="emp-num">{formatAmount(line.totalDeduction)}</td>
                      <td className="emp-num">
                        <strong>{formatAmount(line.net)}</strong>
                      </td>
                      <td className="emp-num">{formatAmount(line.companyTotal)}</td>
                      {canChange && (
                        <td>
                          <button type="button" onClick={() => setEditingId(line.userId)}>
                            {text('edit')}
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {canEdit && (
            <div className="emp-actions">
              {data.isClosed ? (
                <button type="button" disabled={action.isPending} onClick={() => action.run(() => api.reopen(month))}>
                  {text('reopen')}
                </button>
              ) : (
                <button
                  type="button"
                  className="emp-button--primary"
                  disabled={action.isPending || data.lines.length === 0}
                  onClick={() => action.run(() => api.close(month))}
                >
                  {text('close')}
                </button>
              )}
            </div>
          )}
        </>
      )}
      {editing !== undefined && (
        <LineEditForm
          key={`${month}-${editing.userId}`}
          line={editing}
          disabled={action.isPending}
          onSave={(edit) => {
            action.run(() => api.editLine(month, editing.userId, edit))
            setEditingId('')
          }}
          onCancel={() => setEditingId('')}
        />
      )}
    </section>
  )
}
