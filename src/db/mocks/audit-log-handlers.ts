import { http, HttpResponse } from 'msw'
import { searchAuditLog } from './audit-log-logic'
import { loadAuditLog } from './audit-log-store'
import { currentUser } from './auth-logic'
import { API_BASE_URL } from './mock-config'
import { mockStore, unauthorizedReply } from './mock-handler-utils'

const MAX_SIZE = 100
const positive = (value: string | null, fallback: number) => (Number(value) >= 1 ? Math.floor(Number(value)) : fallback)

/** 감사 로그 조회(`GET /audit-logs?actor&from&to&page&size`). 수정, 삭제 요청은 없다 */
export const auditLogHandlers = [
  http.get(`${API_BASE_URL}/audit-logs`, async ({ request }) => {
    if (currentUser(await mockStore.load(), Date.now()) === undefined) return unauthorizedReply()
    const params = new URL(request.url).searchParams
    const page = positive(params.get('page'), 1)
    const size = Math.min(positive(params.get('size'), 20), MAX_SIZE)
    const rows = searchAuditLog(loadAuditLog(), {
      actor: params.get('actor') ?? '',
      from: params.get('from') ?? '',
      to: params.get('to') ?? '',
    })
    return HttpResponse.json({ items: rows.slice((page - 1) * size, page * size), totalCount: rows.length })
  }),
]
