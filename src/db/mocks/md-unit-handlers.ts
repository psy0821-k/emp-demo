import { http } from 'msw'
import { addUnit, setUnitActive } from './md-category-logic'
import { mdStore, mdUrl, notFoundReply, readId, replyWith } from './md-handler-utils'
import { readJson as readBody } from './mock-values'

/** 단위 등록, 폐지와 다시 사용(`PUT /{id}/active`). 이름이 겹치면 409, 사용 중인 품목이 있는 단위의 폐지는 409다 */
export const unitHandlers = [
  http.post(mdUrl('/units'), async ({ request }) => replyWith(addUnit(mdStore.load(), await readBody(request)), 201)),
  http.put(mdUrl('/units/:id/active'), async ({ params, request }) => {
    const id = readId(params)
    return id === undefined ? notFoundReply('단위') : replyWith(setUnitActive(mdStore.load(), id, await readBody(request)))
  }),
]
