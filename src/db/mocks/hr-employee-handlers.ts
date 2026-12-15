import { http, HttpResponse } from 'msw'
import { addEmployee, updateEmployee } from './hr-employee-logic'
import { hrStore, hrUrl, notFoundReply, readId, replyWith } from './hr-handler-utils'
import { toEmployeeResponse } from './hr-logic'
import { readJson as readBody } from './mock-values'

/** 직원 상세, 등록, 수정. 사번은 서버가 정하고 퇴사한 직원의 수정은 거절한다 */
export const employeeHandlers = [
  http.get(hrUrl('/employees/:id'), ({ params }) => {
    const id = readId(params)
    const state = hrStore.load()
    const employee = id === undefined ? undefined : state.employees.find((item) => item.id === id)
    return employee === undefined ? notFoundReply('직원') : HttpResponse.json(toEmployeeResponse(state, employee))
  }),
  http.post(hrUrl('/employees'), async ({ request }) => replyWith(addEmployee(hrStore.load(), await readBody(request)), 201)),
  http.put(hrUrl('/employees/:id'), async ({ params, request }) => {
    const id = readId(params)
    return id === undefined ? notFoundReply('직원') : replyWith(updateEmployee(hrStore.load(), id, await readBody(request)))
  }),
]
