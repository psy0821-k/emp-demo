import { http } from 'msw'
import { addDepartment, renameDepartment } from './hr-department-logic'
import { hrStore, hrUrl, notFoundReply, readBody, readId, replyWith } from './hr-handler-utils'

/** 부서 등록과 이름 수정 */
export const departmentWriteHandlers = [
  http.post(hrUrl('/departments'), async ({ request }) => replyWith(addDepartment(hrStore.load(), await readBody(request)), 201)),
  http.put(hrUrl('/departments/:id'), async ({ params, request }) => {
    const id = readId(params)
    return id === undefined ? notFoundReply('부서') : replyWith(renameDepartment(hrStore.load(), id, await readBody(request)))
  }),
]
