import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { useState } from 'react'
import { useExpenseText } from '../../expense/expense-text'
import { useExpenseAction, useExpenseApi } from '../../hooks/useExpense'
import { formatAmount } from '../../region/format-region'
import { TableHead } from '../../page-layout/table-head'
import { EXPENSE_KEY } from '../../configs/query-keys'

const COLUMNS = ['category', 'budget', 'used', 'remaining'] as const

/** 항목별 연간 예산과 사용액. 예산을 넘으면 남은 금액이 마이너스다. canEdit는 표시용이며 서버가 권한을 검증한다 */
export function BudgetPage({ canEdit }: { canEdit: boolean }) {
  const text = useExpenseText()
  const api = useExpenseApi()
  const [year, setYear] = useState(() => new Date().getFullYear())
  const budgets = useQuery({ queryKey: [...EXPENSE_KEY, 'budgets', year], queryFn: ({ signal }) => api.budgets(year, signal) })
  const action = useExpenseAction()

  return (
    <section aria-labelledby="budget-title">
      <PageHeader titleId="budget-title" title={text('budgetTitle')} />
      <div className="emp-toolbar">
        <button type="button" onClick={() => setYear(year - 1)}>
          {text('prevYear')}
        </button>
        <strong>{year}</strong>
        <button type="button" onClick={() => setYear(year + 1)}>
          {text('nextYear')}
        </button>
      </div>
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {budgets.isPending && <p role="status">{text('loading')}</p>}
      {budgets.isError && <p role="alert">{text('loadFailed')}</p>}
      {budgets.data !== undefined && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text}>
              {canEdit && <th scope="col">{text('editBudget')}</th>}
            </TableHead>
            <tbody>
              {budgets.data.map((row) => (
                <tr key={row.category}>
                  <th scope="row">{row.category}</th>
                  <td className="emp-num">{formatAmount(row.budget)}</td>
                  <td className="emp-num">{formatAmount(row.used)}</td>
                  <td className="emp-num">
                    {formatAmount(row.remaining)} {row.remaining < 0 && <StatusBadge tone="danger">{text('over')}</StatusBadge>}
                  </td>
                  {canEdit && (
                    <td>
                      <BudgetInput
                        key={`${year}-${row.category}-${row.budget}`}
                        label={`${row.category} ${text('budget')}`}
                        initial={row.budget}
                        disabled={action.isPending}
                        onSave={(amount) => action.run(() => api.setBudget(year, row.category, amount))}
                      />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

interface BudgetInputProps {
  label: string
  initial: number
  disabled: boolean
  onSave: (amount: number) => void
}

function BudgetInput({ label, initial, disabled, onSave }: BudgetInputProps) {
  const text = useExpenseText()
  const [value, setValue] = useState(String(initial))
  const isValid = /^\d{1,12}$/.test(value)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        if (isValid) onSave(Number(value))
      }}
    >
      <input aria-label={label} inputMode="numeric" maxLength={12} value={value} onChange={(event) => setValue(event.target.value)} />{' '}
      <button type="submit" disabled={disabled || !isValid}>
        {text('save')}
      </button>
    </form>
  )
}
