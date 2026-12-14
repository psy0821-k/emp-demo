import { http, HttpResponse } from 'msw'
import { listCategories, listUnits } from './md-category-logic'
import { failureReply, mdStore, mdUrl, notFoundReply, readId, replyWith } from './md-handler-utils'
import { itemHistory } from './md-item-history'
import { addItem, listItems, setItemActive, toItemResponse, updateItem } from './md-item-logic'
import { readJson as readBody } from './mock-values'

/**
 * 품목 목록(`q`, `type`, `active`, `page`, `size`), 상세, 등록, 수정, 폐지와 다시 사용(`PUT /{id}/active`)과
 * 품목 폼의 선택지(`GET /item-categories`, `GET /units`).
 * 품목 코드는 서버가 정하고, 폐지한 품목의 수정은 409, 폐지한 분류와 단위의 선택은 400으로 거절한다
 */
export const itemHandlers = [
  http.get(mdUrl('/items'), ({ request }) => {
    const result = listItems(mdStore.load(), new URL(request.url).searchParams)
    return 'ok' in result ? failureReply(result) : HttpResponse.json(result)
  }),
  http.get(mdUrl('/items/:id'), ({ params }) => {
    const id = readId(params)
    const state = mdStore.load()
    const item = id === undefined ? undefined : state.items.find((row) => row.id === id)
    return item === undefined ? notFoundReply('품목') : HttpResponse.json(toItemResponse(state, item))
  }),
  http.post(mdUrl('/items'), async ({ request }) => replyWith(itemHistory.create(addItem(mdStore.load(), await readBody(request))), 201)),
  http.put(mdUrl('/items/:id'), async ({ params, request }) => {
    const id = readId(params)
    const state = mdStore.load()
    return id === undefined ? notFoundReply('품목') : replyWith(itemHistory.update(state, updateItem(state, id, await readBody(request))))
  }),
  http.put(mdUrl('/items/:id/active'), async ({ params, request }) => {
    const id = readId(params)
    return id === undefined
      ? notFoundReply('품목')
      : replyWith(itemHistory.active(setItemActive(mdStore.load(), id, await readBody(request))))
  }),
  http.get(mdUrl('/item-categories'), () => HttpResponse.json(listCategories(mdStore.load()))),
  http.get(mdUrl('/units'), () => HttpResponse.json(listUnits(mdStore.load()))),
]
