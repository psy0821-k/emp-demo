import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { useState } from 'react'
import { ExpenseTable } from '../../expense/expense-table'
import { useExpenseText } from '../../expense/expense-text'
import { useExpenseApi } from '../../hooks/useExpense'
import { formatAmount } from '../../region/format-region'
import { currentMonthKey as currentMonth } from '../../utils/date-key'
import { EXPENSE_KEY } from '../../configs/query-keys'

/** 내 경비: 승인된 내 지출과 지급 상태, 한 달 합계. 청구는 결재의 지출 양식으로 한다 */
export function MyExpensePage() {
  const text = useExpenseText()
  const api = useExpenseApi()
  const [month, setMonth] = useState(() => currentMonth())
  const mine = useQuery({
    queryKey: [...EXPENSE_KEY, 'me', month],
    queryFn: ({ signal }) => api.mine(month, signal),
    enabled: month !== '',
  })

  return (
    <section aria-labelledby="my-expense-title">
      <PageHeader titleId="my-expense-title" title={text('myTitle')} />
      <p>{text('howToClaim')}</p>
      <div className="emp-toolbar">
        <label>
          {text('month')} <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>
      </div>
      {mine.isPending && <p role="status">{text('loading')}</p>}
      {mine.isError && <p role="alert">{text('loadFailed')}</p>}
      {mine.data !== undefined && (
        <>
          <p className="emp-panel">
            {text('total')} <strong>{formatAmount(mine.data.totalAmount)}</strong>
          </p>
          <ExpenseTable items={mine.data.items} />
        </>
      )}
    </section>
  )
}
