import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { BudgetPage } from '../../pages/ExpenseBudget'
import { EXPENSE_ROUTES } from '../../expense/expense-config'
import { ExpenseClientContext } from '../../contexts/ExpenseContext'
import { PaymentPage } from '../../pages/ExpensePayment'
import { useCanEdit } from '../../hooks/useCanEdit'

const connection = { client: httpClient }

export function ExpenseProvider({ children }: { children: ReactNode }) {
  return <ExpenseClientContext.Provider value={connection}>{children}</ExpenseClientContext.Provider>
}

// 수정 버튼은 해당 권한 페이지의 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function PaymentRoute() {
  return <PaymentPage canEdit={useCanEdit(EXPENSE_ROUTES.payments)} />
}

export function BudgetRoute() {
  return <BudgetPage canEdit={useCanEdit(EXPENSE_ROUTES.budgets)} />
}
