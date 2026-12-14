import type { HttpClient } from '../api/types'

/** 서버 경로의 기본 앞부분. 서버가 다르면 한 곳에서 바꾼다 */
export const EXPENSE_PATH = '/expenses'

/** 라우터에 등록할 화면 주소 */
export const EXPENSE_ROUTES = {
  mine: '/expenses',
  payments: '/expenses/payments',
  budgets: '/expenses/budgets',
} as const

export interface ExpenseConnection {
  client: HttpClient
  basePath?: string | undefined
}
