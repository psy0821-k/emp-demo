import { http, HttpResponse } from 'msw'
import { hrStore, hrUrl } from './hr-handler-utils'
import { listPositions, readPositionKind } from './hr-logic'
import { errorReply } from './mock-reply'

/** 직급, 직책 목록(`?kind=rank|duty`, 없으면 전체). 직원의 직급 선택지도 이 응답을 쓴다 */
export const positionListHandlers = [
  http.get(hrUrl('/positions'), ({ request }) => {
    const kind = readPositionKind(new URL(request.url).searchParams)
    if (kind === null) return errorReply(400, '종류를 확인해 주세요.')
    return HttpResponse.json(listPositions(hrStore.load(), kind))
  }),
]
