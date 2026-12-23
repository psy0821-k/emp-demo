import { EXPENSE_ROUTES } from '../configs/expense-config'
import type { AppFeature } from './feature-types'
import { ExpenseProvider } from '../contexts/ExpenseContext/provider'
import { BudgetRoute, PaymentRoute } from './expense-routes'
import { lazyPage } from './lazy-page'

const MyExpensePage = lazyPage(() => import('../pages/ExpenseMy'), 'MyExpensePage')
/** 경비와 예산 화면. 권한 모듈과 함께면 아래 주소를 권한 페이지로 등록해야 열린다 */
export const expenseFeature: AppFeature = {
  name: '경비',
  Provider: ExpenseProvider,
  routes: [
    { path: EXPENSE_ROUTES.mine, element: <MyExpensePage /> },
    { path: EXPENSE_ROUTES.payments, element: <PaymentRoute /> },
    { path: EXPENSE_ROUTES.budgets, element: <BudgetRoute /> },
  ],
  menu: [
    { path: EXPENSE_ROUTES.mine, label: '내 경비' },
    { path: EXPENSE_ROUTES.payments, label: '지급 처리' },
    { path: EXPENSE_ROUTES.budgets, label: '예산' },
  ],
}
