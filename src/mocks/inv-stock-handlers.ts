import { http, HttpResponse } from 'msw'
import { loadInvState, readRefs } from './inv-handler-utils'
import { listStocks } from './inv-logic'
import { mdUrl } from './md-handler-utils'
import { errorReply } from './mock-reply'

/** 현재고 목록(품목, 제조번호, 창고, 임박, 부족 조건과 정렬) */
export const stockHandlers = [
  http.get(mdUrl('/stocks'), ({ request }) => {
    const result = listStocks(loadInvState(), readRefs(), new URL(request.url).searchParams)
    return 'ok' in result ? errorReply(result.status, result.message) : HttpResponse.json(result)
  }),
]
