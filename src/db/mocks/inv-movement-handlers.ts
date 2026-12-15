import { http, HttpResponse } from 'msw'
import { loadInvState } from './inv-handler-utils'
import { listMovements } from './inv-logic'
import { mdUrl } from './md-handler-utils'
import { errorReply } from './mock-reply'

/** 입출고 이력 목록(최근 순) */
export const movementHandlers = [
  http.get(mdUrl('/stock-movements'), ({ request }) => {
    const result = listMovements(loadInvState(), new URL(request.url).searchParams)
    return 'ok' in result ? errorReply(result.status, result.message) : HttpResponse.json(result)
  }),
]
