import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../page-layout/page-header'
import { useState } from 'react'
import type { Expense, PaymentStatus } from './expense-api'
import { ExpenseTable } from './expense-table'
import { useExpenseText } from './expense-text'
import { EXPENSE_KEY, useExpenseAction, useExpenseApi } from './use-expense'
import { formatAmount } from '../region/format-region'

const STATUSES: PaymentStatus[] = ['waiting', 'paid']

function today(now: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/** 지급 처리: 승인된 경비를 지급 완료로 바꾼다. canEdit는 표시용이며 서버가 권한을 검증한다 */
export function PaymentPage({ canEdit }: { canEdit: boolean }) {
  const text = useExpenseText()
  const api = useExpenseApi()
  const [status, setStatus] = useState<PaymentStatus>('waiting')
  const [selected, setSelected] = useState<Expense | null>(null)
  const list = useQuery({ queryKey: [...EXPENSE_KEY, 'payments', status], queryFn: ({ signal }) => api.payments(status, signal) })
  const action = useExpenseAction()
  const [paidAt, setPaidAt] = useState(() => today())

  return (
    <section aria-labelledby="payment-title">
      <PageHeader titleId="payment-title" title={text('paymentTitle')} />
      <div className="emp-tabs">
        {STATUSES.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => {
              setStatus(value)
              setSelected(null)
            }}
          >
            {text(value)}
          </button>
        ))}
      </div>
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {list.isPending && <p role="status">{text('loading')}</p>}
      {list.isError && <p role="alert">{text('loadFailed')}</p>}
      {list.data !== undefined && (
        <>
          <p className="emp-panel">
            {text('total')} <strong>{formatAmount(list.data.totalAmount)}</strong>
          </p>
          <ExpenseTable
            items={list.data.items}
            showRequester
            action={
              canEdit && status === 'waiting'
                ? (expense) => (
                    <button type="button" onClick={() => setSelected(expense)}>
                      {text('pay')}
                    </button>
                  )
                : undefined
            }
          />
        </>
      )}
      {selected !== null && (
        // 되돌릴 수 없으므로 내용을 다시 보여 주고 확인받는다
        <div role="group" aria-label={text('confirmPay')} className="emp-panel">
          <p>
            {selected.requesterName} · {selected.number} {selected.title} · <strong>{formatAmount(selected.amount)}</strong>
          </p>
          <p>{text('confirmPay')}</p>
          <label>
            {text('paidDate')} <input type="date" value={paidAt} onChange={(event) => setPaidAt(event.target.value)} />
          </label>
          <button
            type="button"
            className="emp-button--primary"
            disabled={action.isPending || paidAt === ''}
            onClick={() => {
              action.run(() => api.pay(selected.docId, paidAt))
              setSelected(null)
            }}
          >
            {text('confirm')}
          </button>{' '}
          <button type="button" onClick={() => setSelected(null)}>
            {text('cancel')}
          </button>
        </div>
      )}
    </section>
  )
}
