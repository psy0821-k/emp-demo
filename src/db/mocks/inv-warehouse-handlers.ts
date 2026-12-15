import { http, HttpResponse } from 'msw'
import { loadInvState, replyInv } from './inv-handler-utils'
import { addLocation, addWarehouse, setWarehouseActive } from './inv-logic'
import { mdUrl, readId } from './md-handler-utils'
import { readJson as readBody } from './mock-values'

/** 창고 목록, 등록, 폐지와 다시 사용, 보관 위치 추가 */
export const warehouseHandlers = [
  http.get(mdUrl('/warehouses'), () => HttpResponse.json(loadInvState().warehouses)),
  http.post(mdUrl('/warehouses'), async ({ request }) => {
    const body = await readBody(request)
    return replyInv(addWarehouse(loadInvState(), body), 201)
  }),
  http.put(mdUrl('/warehouses/:id/active'), async ({ params, request }) => {
    const body = await readBody(request)
    return replyInv(setWarehouseActive(loadInvState(), readId(params) ?? '', body))
  }),
  http.post(mdUrl('/warehouses/:id/locations'), async ({ params, request }) => {
    const body = await readBody(request)
    return replyInv(addLocation(loadInvState(), readId(params) ?? '', body), 201)
  }),
]
