import { http, HttpResponse } from 'msw'
import { hrStore, hrUrl } from './hr-handler-utils'
import { listEmployees, readEmployeesQuery } from './hr-logic'
import { errorReply } from './mock-reply'

/**
 * 직원 목록(`q`, `status`, `departmentId`, `includeChildren`, `page`, `size`).
 * `includeChildren=true`가 아니면 직접 소속만 돌려준다. 부서의 소속 직원 보기도 이 응답을 쓴다
 */
export const employeeListHandlers = [
  http.get(hrUrl('/employees'), ({ request }) => {
    const result = readEmployeesQuery(new URL(request.url).searchParams)
    if (!result.ok) return errorReply(400, result.message)
    return HttpResponse.json(listEmployees(hrStore.load(), result.query))
  }),
]
