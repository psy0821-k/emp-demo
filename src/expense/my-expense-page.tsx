import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { ExpenseTable } from './expense-table'
import { useExpenseText } from './expense-text'
import { EXPENSE_KEY, useExpenseApi } from './use-expense'
import { formatAmount } from '../region/format-region'

function currentMonth(now: Date = new Date()): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

/** 내 경비: 승인된 내 지출과 지급 상태, 한 달 합계. 청구는 결재의 지출 양식으로 한다 */
export function MyExpensePage() {
  const text = useExpenseText()
  const api = useExpenseApi()
  const [month, setMonth] = useState(() => currentMonth())
  const mine = useQuery({ queryKey: [...EXPENSE_KEY, 'me', month], queryFn: ({ signal }) => api.mine(month, signal), enabled: month !== '' })

  return (
    <section aria-labelledby="my-expense-title">
      <h2 id="my-expense-title">{text('myTitle')}</h2>
      <p>{text('howToClaim')}</p>
      <p>
        <label>
          {text('month')} <input type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
        </label>
      </p>
      {mine.isPending && <p role="status">{text('loading')}</p>}
      {mine.isError && <p role="alert">{text('loadFailed')}</p>}
      {mine.data !== undefined && (
        <>
          <p>
            {text('total')} <strong>{formatAmount(mine.data.totalAmount)}</strong>
          </p>
          <ExpenseTable items={mine.data.items} />
        </>
      )}
    </section>
  )
}
