import { http, HttpResponse } from 'msw'
import {
  createAccount,
  listAccounts,
  listLogins,
  listRoles,
  resetPassword,
  setAccountLocked,
  toAccount,
  updateAccount,
} from './admin-account-logic'
import type { AccountResult } from './admin-account-logic'
import { API_BASE_URL } from './mock-config'
import { createUserId, errorReply, mockStore } from './mock-handler-utils'
import { readJson } from './mock-values'
import { createHrStore } from './hr-store'
import { activeEmployees } from './shift-coverage-store'

const BASE = `${API_BASE_URL}/admin-accounts`

/** 성공하면 저장하고 계정을 돌려주고, 실패하면 상태 코드와 문구로 답한다 */
function reply(result: AccountResult, status = 200) {
  if (!result.ok) return errorReply(result.status, result.message)
  mockStore.save(result.state)
  return HttpResponse.json(toAccount(result.user), { status })
}

function readPaging(url: string) {
  const params = new URL(url).searchParams
  return { query: params.get('query') ?? '', page: Number(params.get('page') ?? 1), size: Number(params.get('size') ?? 20) }
}

/** 관리자 계정의 목 서버. 로그인 목 서버와 같은 계정을 쓰므로 등록한 계정으로 로그인할 수 있다 */
export const adminAccountHandlers = [
  http.get(`${BASE}/roles`, () => HttpResponse.json(listRoles())),
  http.get(`${BASE}/employees`, () => {
    const departments = createHrStore(window.localStorage).load().departments
    const nameOf = (id: string) => departments.find((department) => department.id === id)?.name ?? ''
    return HttpResponse.json(activeEmployees().map(({ id, name, departmentId }) => ({ id, name, departmentName: nameOf(departmentId) })))
  }),
  http.get(BASE, async ({ request }) => {
    const { query, page, size } = readPaging(request.url)
    return HttpResponse.json(listAccounts(await mockStore.load(), query, page, size))
  }),
  http.post(BASE, async ({ request }) => {
    const body = await readJson(request)
    const employeeIds = activeEmployees().map((employee) => employee.id)
    return reply(await createAccount(await mockStore.load(), body, createUserId(), employeeIds), 201)
  }),
  http.patch(`${BASE}/:id`, async ({ params, request }) => {
    const body = await readJson(request)
    const employeeIds = activeEmployees().map((employee) => employee.id)
    return reply(updateAccount(await mockStore.load(), String(params['id']), body, employeeIds))
  }),
  http.post(`${BASE}/:id/lock`, async ({ params }) => reply(setAccountLocked(await mockStore.load(), String(params['id']), true))),
  http.post(`${BASE}/:id/unlock`, async ({ params }) => reply(setAccountLocked(await mockStore.load(), String(params['id']), false))),
  http.post(`${BASE}/:id/reset-password`, async ({ params }) => {
    const result = await resetPassword(await mockStore.load(), String(params['id']))
    if (!result.ok) return errorReply(result.status, result.message)
    mockStore.save(result.state)
    return new HttpResponse(null, { status: 204 })
  }),
  http.get(`${BASE}/:id/login-history`, async ({ params, request }) => {
    const { page, size } = readPaging(request.url)
    return HttpResponse.json(listLogins(await mockStore.load(), String(params['id']), page, size))
  }),
]
