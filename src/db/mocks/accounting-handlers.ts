import { http, HttpResponse } from 'msw'
import { ACCOUNTS, accountLedgerOf, journalsOf, trialBalanceOf, writeJournal } from './accounting-logic'
import { loadJournals, saveJournals } from './accounting-store'
import { currentUser } from './auth-logic'
import { API_BASE_URL } from './mock-config'
import { errorReply, mockStore, unauthorizedReply } from './mock-handler-utils'
import { loadSeededPayrollState } from './payroll-store'
import { readJson } from './mock-values'

const BASE = `${API_BASE_URL}/accounting`
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

/** 로그인하지 않았으면 undefined */
async function loadBooks() {
  const state = await mockStore.load()
  if (currentUser(state, Date.now()) === undefined) return undefined
  return loadJournals(loadSeededPayrollState(state.users))
}

/** 조회 월을 받는 요청의 공통 처리 */
async function replyMonth(request: Request, reply: (journals: ReturnType<typeof loadJournals>, month: string) => Response) {
  const journals = await loadBooks()
  if (journals === undefined) return unauthorizedReply()
  const month = new URL(request.url).searchParams.get('month') ?? ''
  return MONTH_PATTERN.test(month) ? reply(journals, month) : errorReply(400, '조회할 달을 확인해 주세요.')
}

export const accountingHandlers = [
  http.get(`${BASE}/accounts`, async () => ((await loadBooks()) === undefined ? unauthorizedReply() : HttpResponse.json(ACCOUNTS))),
  http.get(`${BASE}/journals`, ({ request }) => replyMonth(request, (journals, month) => HttpResponse.json(journalsOf(journals, month)))),
  http.post(`${BASE}/journals`, async ({ request }) => {
    const body = await readJson(request)
    const journals = await loadBooks()
    if (journals === undefined) return unauthorizedReply()
    const result = writeJournal(journals, body)
    if (!result.ok) return errorReply(400, result.message)
    saveJournals(result.journals)
    return new HttpResponse(null, { status: 204 })
  }),
  http.get(`${BASE}/trial-balance`, ({ request }) =>
    replyMonth(request, (journals, month) => HttpResponse.json(trialBalanceOf(journals, month))),
  ),
  http.get(`${BASE}/accounts/:code/ledger`, ({ request, params }) =>
    replyMonth(request, (journals, month) => {
      const ledger = accountLedgerOf(journals, String(params['code']), month)
      return ledger === undefined ? errorReply(404, '계정과목을 찾을 수 없습니다.') : HttpResponse.json(ledger)
    }),
  ),
]
