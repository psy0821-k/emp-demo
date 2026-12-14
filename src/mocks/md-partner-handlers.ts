import { http, HttpResponse } from 'msw'
import { failureReply, mdStore, mdUrl, notFoundReply, readId, replyWith } from './md-handler-utils'
import { partnerHistory } from './md-partner-history'
import { addPartner, listPartners, setPartnerActive, updatePartner } from './md-partner-logic'
import { readJson as readBody } from './mock-values'

/**
 * 거래처 목록(`q`, `type`, `active`, `page`, `size`), 상세, 등록, 수정, 폐지와 다시 사용(`PUT /{id}/active`).
 * 거래처 코드는 서버가 정하고, 폐지한 거래처의 수정은 409, 사업자등록번호는 검증 숫자와 중복을 확인한다
 */
export const partnerHandlers = [
  http.get(mdUrl('/partners'), ({ request }) => {
    const result = listPartners(mdStore.load(), new URL(request.url).searchParams)
    return 'ok' in result ? failureReply(result) : HttpResponse.json(result)
  }),
  // 시험 응답: 끝자리가 0이면 폐업, 아니면 영업 중. `/partners/:id`보다 먼저 두어야 한다
  http.get(mdUrl('/partners/business-status'), ({ request }) => {
    const number = new URL(request.url).searchParams.get('number') ?? ''
    return HttpResponse.json({ status: number.endsWith('0') ? 'closed' : 'active', isSample: true })
  }),
  http.get(mdUrl('/partners/:id'), ({ params }) => {
    const id = readId(params)
    const partner = id === undefined ? undefined : mdStore.load().partners.find((row) => row.id === id)
    return partner === undefined ? notFoundReply('거래처') : HttpResponse.json(partner)
  }),
  http.post(mdUrl('/partners'), async ({ request }) =>
    replyWith(partnerHistory.create(addPartner(mdStore.load(), await readBody(request))), 201),
  ),
  http.put(mdUrl('/partners/:id'), async ({ params, request }) => {
    const id = readId(params)
    const state = mdStore.load()
    return id === undefined
      ? notFoundReply('거래처')
      : replyWith(partnerHistory.update(state, updatePartner(state, id, await readBody(request))))
  }),
  http.put(mdUrl('/partners/:id/active'), async ({ params, request }) => {
    const id = readId(params)
    return id === undefined
      ? notFoundReply('거래처')
      : replyWith(partnerHistory.active(setPartnerActive(mdStore.load(), id, await readBody(request))))
  }),
]
