import { http, HttpResponse } from 'msw'
import { currentUser } from './auth-logic'
import { createHrStore } from './hr-store'
import { API_BASE_URL } from './mock-config'
import { errorReply, mockStore, unauthorizedReply } from './mock-handler-utils'
import { closeMonth, editLine, monthLines, payslipsOf, reopenMonth, setRates, setWage, voucherOf } from './payroll-logic'
import { overtimeOf } from './payroll-overtime'
import { loadSeededPayrollState, replyPayroll } from './payroll-store'
import { readJson } from './mock-values'

const BASE = `${API_BASE_URL}/payroll`
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

async function loadUsers() {
  const state = await mockStore.load()
  const { employees, departments } = createHrStore(window.localStorage).load()
  const users = state.users.map((user) => {
    const employee = employees.find((row) => row.id === user.employeeId)
    if (employee === undefined) return user
    const department = departments.find((row) => row.id === employee.departmentId)?.name ?? ''
    return { ...user, profile: { department, position: employee.position, joinedAt: employee.joinedAt } }
  })
  return { me: currentUser(state, Date.now()), users }
}

export const payrollHandlers = [
  http.get(`${BASE}/ledger`, async ({ request }) => {
    const { me, users } = await loadUsers()
    if (me === undefined) return unauthorizedReply()
    const month = new URL(request.url).searchParams.get('month') ?? ''
    if (!MONTH_PATTERN.test(month)) return errorReply(400, '조회할 달을 확인해 주세요.')
    return HttpResponse.json(monthLines(loadSeededPayrollState(users), users, month, overtimeOf))
  }),
  http.put(`${BASE}/ledger/:month/:userId`, async ({ params, request }) => {
    const body = await readJson(request)
    const { me, users } = await loadUsers()
    if (me === undefined) return unauthorizedReply()
    return replyPayroll(editLine(loadSeededPayrollState(users), users, String(params['month']), String(params['userId']), body))
  }),
  http.post(`${BASE}/ledger/:month/close`, async ({ params }) => {
    const { me, users } = await loadUsers()
    if (me === undefined) return unauthorizedReply()
    const month = String(params['month'])
    if (!MONTH_PATTERN.test(month)) return errorReply(400, '마감할 달을 확인해 주세요.')
    return replyPayroll(closeMonth(loadSeededPayrollState(users), users, month, overtimeOf))
  }),
  http.post(`${BASE}/ledger/:month/reopen`, async ({ params }) => {
    const { me, users } = await loadUsers()
    return me === undefined ? unauthorizedReply() : replyPayroll(reopenMonth(loadSeededPayrollState(users), String(params['month'])))
  }),
  http.get(`${BASE}/settings`, async () => {
    const { me, users } = await loadUsers()
    if (me === undefined) return unauthorizedReply()
    const state = loadSeededPayrollState(users)
    const employees = users.map((user) => ({ userId: user.id, name: user.name, wage: state.wages[user.id] ?? null }))
    return HttpResponse.json({ rates: state.rates, employees })
  }),
  http.put(`${BASE}/settings/rates`, async ({ request }) => {
    const body = await readJson(request)
    const { me, users } = await loadUsers()
    return me === undefined ? unauthorizedReply() : replyPayroll(setRates(loadSeededPayrollState(users), body))
  }),
  http.put(`${BASE}/settings/wages/:userId`, async ({ params, request }) => {
    const body = await readJson(request)
    const { me, users } = await loadUsers()
    return me === undefined
      ? unauthorizedReply()
      : replyPayroll(setWage(loadSeededPayrollState(users), users, String(params['userId']), body))
  }),
  http.get(`${BASE}/voucher`, async ({ request }) => {
    const { me, users } = await loadUsers()
    if (me === undefined) return unauthorizedReply()
    const month = new URL(request.url).searchParams.get('month') ?? ''
    if (!MONTH_PATTERN.test(month)) return errorReply(400, '조회할 달을 확인해 주세요.')
    return HttpResponse.json({ voucher: voucherOf(loadSeededPayrollState(users), month) })
  }),
  http.get(`${BASE}/payslips`, async () => {
    const { me, users } = await loadUsers()
    return me === undefined ? unauthorizedReply() : HttpResponse.json(payslipsOf(loadSeededPayrollState(users), me.id))
  }),
]
