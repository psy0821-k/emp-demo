/** 경비와 예산 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다 */
import { EXPENSE_CATEGORIES } from './approval-logic'

const MAX_AMOUNT = 999_999_999_999

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const EXPENSE_STATE_VERSION = 1

/** 결재가 최종 승인된 지출 */
export interface ApprovedExpense {
  docId: string
  number: string
  title: string
  requesterId: string
  requesterName: string
  usedAt: string
  amount: number
  category: string
  receipt?: { name: string; dataUrl: string }
}

export interface ExpenseState {
  version: typeof EXPENSE_STATE_VERSION
  /** 결재 문서 id → 지급일 */
  payments: Record<string, string>
  /** `연도|항목` → 연간 예산 */
  budgets: Record<string, number>
}

export type ExpenseFailure = { ok: false; status: 400 | 404 | 409; message: string }
export type ExpenseResult = { ok: true; state: ExpenseState } | ExpenseFailure

const fail = (status: ExpenseFailure['status'], message: string): ExpenseFailure => ({ ok: false, status, message })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const isDate = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))

export function createExpenseState(): ExpenseState {
  return { version: EXPENSE_STATE_VERSION, payments: {}, budgets: {} }
}

/** 승인된 경비에 지급일을 붙인다(사용일이 최근인 것부터) */
export function listExpenses(state: ExpenseState, expenses: readonly ApprovedExpense[]) {
  return [...expenses]
    .sort((a, b) => b.usedAt.localeCompare(a.usedAt))
    .map((expense) => ({ ...expense, paidAt: state.payments[expense.docId] ?? null }))
}

/** 지급 완료 처리. 되돌릴 수 없다 */
export function payExpense(state: ExpenseState, expenses: readonly ApprovedExpense[], docId: string, body: unknown): ExpenseResult {
  if (!expenses.some((expense) => expense.docId === docId)) return fail(404, '승인된 경비를 찾을 수 없습니다.')
  if (state.payments[docId] !== undefined) return fail(409, '이미 지급한 경비입니다.')
  const paidAt = isRecord(body) ? body['paidAt'] : undefined
  if (!isDate(paidAt)) return fail(400, '지급일을 확인해 주세요.')
  return { ok: true, state: { ...state, payments: { ...state.payments, [docId]: paidAt } } }
}

/** 항목별 예산과 사용액. 사용액은 지급 대기와 지급 완료를 모두 더하고 사용일의 연도로 센다 */
export function budgetSummary(state: ExpenseState, expenses: readonly ApprovedExpense[], year: number) {
  const inYear = expenses.filter((expense) => expense.usedAt.startsWith(`${year}-`))
  const categories = [...new Set([...EXPENSE_CATEGORIES, ...inYear.map((expense) => expense.category)])]
  return categories.map((category) => {
    const budget = state.budgets[`${year}|${category}`] ?? 0
    const used = inYear.filter((expense) => expense.category === category).reduce((sum, expense) => sum + expense.amount, 0)
    return { category, budget, used, remaining: budget - used }
  })
}

export function setBudget(state: ExpenseState, body: unknown): ExpenseResult {
  if (!isRecord(body)) return fail(400, '요청 본문을 읽을 수 없습니다.')
  const { year, category, amount } = body
  if (typeof year !== 'number' || !Number.isInteger(year) || year < 2000 || year > 9999) return fail(400, '연도를 확인해 주세요.')
  if (typeof category !== 'string' || !EXPENSE_CATEGORIES.includes(category)) return fail(400, '항목을 확인해 주세요.')
  if (typeof amount !== 'number' || !Number.isInteger(amount) || amount < 0 || amount > MAX_AMOUNT) return fail(400, '예산 금액을 확인해 주세요.')
  return { ok: true, state: { ...state, budgets: { ...state.budgets, [`${year}|${category}`]: amount } } }
}
