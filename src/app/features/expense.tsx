import { EXPENSE_ROUTES } from '../../expense/expense-config'
import { MyExpensePage } from '../../expense/my-expense-page'
import type { AppFeature } from '../app-feature'
import { BudgetRoute, ExpenseProvider, PaymentRoute } from './expense-views'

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
