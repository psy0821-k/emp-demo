import { http, HttpResponse } from 'msw'
import { currentUser } from './auth-logic'
import { hrStore } from './hr-handler-utils'
import { loadInvState, readRefs, saveInvState } from './inv-handler-utils'
import { API_BASE_URL } from './mock-config'
import { errorReply, mockStore, unauthorizedReply } from './mock-handler-utils'
import {
  availableQuantity,
  createSupplyState,
  issueSupply,
  rejectSupply,
  requestSupply,
  SUPPLY_STATE_VERSION,
  usageByDepartment,
} from './supply-logic'
import type { SupplyData, SupplyResult, SupplyState } from './supply-logic'

const BASE = `${API_BASE_URL}/supplies`
const STORAGE_KEY = 'emp-mock-supply'

const readJson = (request: Request): Promise<unknown> => request.json().catch(() => undefined)

function today(now: Date = new Date()): string {
  return now.toLocaleDateString('sv-SE')
}

export function loadSupply(): SupplyState {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<SupplyState> | null
    if (raw?.version === SUPPLY_STATE_VERSION && Array.isArray(raw.items)) return raw as SupplyState
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createSupplyState()
}

const load = (): SupplyData => ({ supply: loadSupply(), inv: loadInvState() })

function reply(result: SupplyResult) {
  if (!result.ok) return errorReply(result.status, result.message)
  saveInvState(result.data.inv)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.data.supply))
  return new HttpResponse(null, { status: 204 })
}

export const supplyHandlers = [
  http.get(`${BASE}/options`, () => {
    const inv = loadInvState()
    const now = today()
    return HttpResponse.json({
      departments: hrStore
        .load()
        .departments.filter((row) => row.active)
        .map(({ id, name }) => ({ id, name })),
      items: readRefs()
        .items.filter((item) => item.active)
        .map(({ id, name }) => ({ id, name, available: availableQuantity(inv, id, now) })),
    })
  }),
  http.get(`${BASE}/usage`, ({ request }) => {
    const month = new URL(request.url).searchParams.get('month') ?? today().slice(0, 7)
    return HttpResponse.json({ month, items: usageByDepartment(loadSupply(), month) })
  }),
  http.get(BASE, () => {
    const items = [...loadSupply().items].reverse()
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.post(BASE, async ({ request }) => {
    const body = await readJson(request)
    const me = currentUser(await mockStore.load(), Date.now())
    if (me === undefined) return unauthorizedReply()
    return reply(requestSupply(load(), readRefs(), hrStore.load(), body, me.name, today()))
  }),
  http.post(`${BASE}/:id/issue`, ({ params }) => reply(issueSupply(load(), readRefs(), String(params['id'])))),
  http.post(`${BASE}/:id/reject`, async ({ request, params }) => {
    const body = await readJson(request)
    return reply(rejectSupply(load(), String(params['id']), body, today()))
  }),
]
