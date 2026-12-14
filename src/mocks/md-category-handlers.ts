import { http } from 'msw'
import { addCategory, moveCategory, renameCategory, setCategoryActive } from './md-category-logic'
import { mdStore, mdUrl, notFoundReply, readId, replyEmpty, replyWith } from './md-handler-utils'
import { readJson as readBody } from './mock-values'

/** 분류 등록, 이름 수정, 끌어서 옮기기(`PUT /{id}/move`), 폐지와 다시 사용. 순환 이동, 폐지한 분류 아래 이동, 사용 중인 품목이 있는 분류의 폐지는 409다 */
export const categoryHandlers = [
  http.post(mdUrl('/item-categories'), async ({ request }) => replyWith(addCategory(mdStore.load(), await readBody(request)), 201)),
  http.put(mdUrl('/item-categories/:id'), async ({ params, request }) => {
    const id = readId(params)
    return id === undefined ? notFoundReply('분류') : replyWith(renameCategory(mdStore.load(), id, await readBody(request)))
  }),
  http.put(mdUrl('/item-categories/:id/move'), async ({ params, request }) => {
    const id = readId(params)
    return id === undefined ? notFoundReply('분류') : replyEmpty(moveCategory(mdStore.load(), id, await readBody(request)))
  }),
  http.put(mdUrl('/item-categories/:id/active'), async ({ params, request }) => {
    const id = readId(params)
    return id === undefined ? notFoundReply('분류') : replyWith(setCategoryActive(mdStore.load(), id, await readBody(request)))
  }),
]
