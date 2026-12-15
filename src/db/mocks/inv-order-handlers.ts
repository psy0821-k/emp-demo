import { http, HttpResponse } from 'msw'
import { loadInvState, readRefs, replyInv } from './inv-handler-utils'
import { cancelOrder, createOrder, listOrders } from './inv-order-logic'
import { mdUrl } from './md-handler-utils'
import { readJson as readBody } from './mock-values'

/** 발주 */
export const orderHandlers = [
  http.get(mdUrl('/purchase-orders'), () => HttpResponse.json(listOrders(loadInvState(), readRefs()))),
  http.post(mdUrl('/purchase-orders'), async ({ request }) => {
    const body = await readBody(request)
    return replyInv(createOrder(loadInvState(), readRefs(), body))
  }),
  http.post(mdUrl('/purchase-orders/:id/cancel'), ({ params }) => replyInv(cancelOrder(loadInvState(), String(params['id'])))),
]
