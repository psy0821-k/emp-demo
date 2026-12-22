import { translateLabel } from '../../i18n/translate-label'
import type { ReactNode } from 'react'
import { StatusBadge } from '../Badge'
import type { Expense } from '../../services/expense-api'
import { useExpenseText } from '../../locales/expense-text'
import { formatAmount, formatDay } from '../../utils/format-region'

interface ExpenseTableProps {
  items: Expense[]
  /** 신청자 열을 보일지 */
  showRequester?: boolean
  /** 줄마다 덧붙일 작업 칸 */
  action?: ((expense: Expense) => ReactNode) | undefined
}

/** 경비 표. 내 경비와 지급 처리가 함께 쓴다 */
export function ExpenseTable({ items, showRequester = false, action }: ExpenseTableProps) {
  const text = useExpenseText()
  if (items.length === 0) return <p className="emp-empty">{text('empty')}</p>
  return (
    <div className="emp-table-wrap">
      <table>
        <thead>
          <tr>
            <th scope="col">{text('usedAt')}</th>
            {showRequester && <th scope="col">{text('requester')}</th>}
            <th scope="col">{text('title')}</th>
            <th scope="col">{text('category')}</th>
            <th scope="col">{text('amount')}</th>
            <th scope="col">{text('receipt')}</th>
            <th scope="col">{text('status')}</th>
            {action !== undefined && <th scope="col">{text('pay')}</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((expense) => (
            <tr key={expense.docId}>
              <td>{formatDay(expense.usedAt)}</td>
              {showRequester && <td>{expense.requesterName}</td>}
              <td>
                {expense.number} {expense.title}
              </td>
              <td>{translateLabel(expense.category)}</td>
              <td className="emp-num">{formatAmount(expense.amount)}</td>
              <td>
                {expense.receipt === undefined ? (
                  '-'
                ) : (
                  <a href={expense.receipt.dataUrl} download={expense.receipt.name}>
                    {expense.receipt.name}
                  </a>
                )}
              </td>
              <td>
                <StatusBadge tone={expense.paidAt === null ? 'warn' : 'ok'}>
                  {expense.paidAt === null ? text('waiting') : `${text('paid')} (${expense.paidAt})`}
                </StatusBadge>
              </td>
              {action !== undefined && <td>{action(expense)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
