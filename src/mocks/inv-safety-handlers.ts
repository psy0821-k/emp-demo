import { http } from 'msw'
import { loadInvState, readRefs, replyInv } from './inv-handler-utils'
import { setSafetyStock } from './inv-logic'
import { mdUrl, readBody } from './md-handler-utils'

/** 안전재고 설정 */
export const safetyHandlers = [
  http.put(mdUrl('/safety-stocks/:itemId'), async ({ params, request }) => {
    const body = await readBody(request)
    return replyInv(setSafetyStock(loadInvState(), readRefs(), String(params['itemId']), body))
  }),
]
