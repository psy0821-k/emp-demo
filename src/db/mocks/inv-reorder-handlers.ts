import { http, HttpResponse } from 'msw'
import { loadInvState, readRefs } from './inv-handler-utils'
import { listReorderSuggestions } from './inv-reorder-logic'
import { mdUrl } from './md-handler-utils'
import { todayKey } from '../../utils/date-key'

/** 발주 제안. 승인은 발주 등록(POST /purchase-orders)을 그대로 쓴다 */
export const reorderHandlers = [
  http.get(mdUrl('/reorder-suggestions'), () => {
    const items = listReorderSuggestions(loadInvState(), readRefs(), todayKey(new Date()))
    return HttpResponse.json({ items, totalCount: items.length })
  }),
]
