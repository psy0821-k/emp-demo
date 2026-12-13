import { http, HttpResponse } from 'msw'
import { loadPeople } from './approval-store'
import { budgetSummary, listExpenses, payExpense, setBudget } from './expense-logic'
import { approvedExpenses, loadExpenseState, replyExpense } from './expense-store'
import { API_BASE_URL } from './mock-config'
import { errorReply, unauthorizedReply } from './mock-handler-utils'

const BASE = `${API_BASE_URL}/expenses`

const readJson = (request: Request): Promise<unknown> => request.json().catch(() => undefined)
const query = (url: string, name: string) => new URL(url).searchParams.get(name) ?? ''

export const expenseHandlers = [
  http.get(`${BASE}/me`, async ({ request }) => {
    const { me } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    const month = query(request.url, 'month')
    if (!/^\d{4}-\d{2}$/.test(month)) return errorReply(400, '조회할 달을 확인해 주세요.')
    const mine = approvedExpenses().filter((expense) => expense.requesterId === me.id && expense.usedAt.startsWith(`${month}-`))
    const items = listExpenses(loadExpenseState(), mine)
    return HttpResponse.json({ items, totalAmount: items.reduce((sum, item) => sum + item.amount, 0) })
  }),
  http.get(`${BASE}/payments`, async ({ request }) => {
    const { me } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    const isPaid = query(request.url, 'status') === 'paid'
    const items = listExpenses(loadExpenseState(), approvedExpenses()).filter((item) => (item.paidAt !== null) === isPaid)
    return HttpResponse.json({ items, totalAmount: items.reduce((sum, item) => sum + item.amount, 0) })
  }),
  http.get(`${BASE}/budgets`, async ({ request }) => {
    const { me } = await loadPeople()
    if (me === undefined) return unauthorizedReply()
    const year = Number(query(request.url, 'year'))
    if (!Number.isInteger(year) || year < 2000) return errorReply(400, '조회할 연도를 확인해 주세요.')
    return HttpResponse.json(budgetSummary(loadExpenseState(), approvedExpenses(), year))
  }),
  http.put(`${BASE}/budgets`, async ({ request }) => {
    const body = await readJson(request)
    const { me } = await loadPeople()
    return me === undefined ? unauthorizedReply() : replyExpense(setBudget(loadExpenseState(), body))
  }),
  http.post(`${BASE}/:id/pay`, async ({ params, request }) => {
    const body = await readJson(request)
    const { me } = await loadPeople()
    return me === undefined ? unauthorizedReply() : replyExpense(payExpense(loadExpenseState(), approvedExpenses(), String(params['id']), body))
  }),
]
