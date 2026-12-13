import { http, HttpResponse } from 'msw'
import { loadAssets, saveAssets } from './asset-store'
import { currentUser } from './auth-logic'
import { hrStore } from './hr-handler-utils'
import {
  addPlan,
  assignRequest,
  completePlan,
  completeRequest,
  createMaintenanceState,
  MAINTENANCE_STATE_VERSION,
  removePlan,
  reportRequest,
} from './maintenance-logic'
import type { MaintenanceData, MaintenanceResult, MaintenanceState } from './maintenance-logic'
import { API_BASE_URL } from './mock-config'
import { errorReply, mockStore, unauthorizedReply } from './mock-handler-utils'

const BASE = `${API_BASE_URL}/maintenance`
const STORAGE_KEY = 'emp-mock-maintenance'

const readJson = (request: Request): Promise<unknown> => request.json().catch(() => undefined)

function today(now: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function loadMaintenance(): MaintenanceState {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<MaintenanceState> | null
    if (raw?.version === MAINTENANCE_STATE_VERSION && Array.isArray(raw.requests) && Array.isArray(raw.plans)) return raw as MaintenanceState
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createMaintenanceState()
}

const load = (): MaintenanceData => ({ maintenance: loadMaintenance(), assets: loadAssets() })

function reply(result: MaintenanceResult) {
  if (!result.ok) return errorReply(result.status, result.message)
  saveAssets(result.data.assets)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.data.maintenance))
  return new HttpResponse(null, { status: 204 })
}

export const maintenanceHandlers = [
  http.get(`${BASE}/options`, () =>
    HttpResponse.json({
      assets: loadAssets()
        .assets.filter((asset) => asset.status !== 'disposed')
        .map((asset) => ({ id: asset.id, name: `${asset.number} ${asset.name}` })),
      employees: hrStore
        .load()
        .employees.filter((row) => row.status === 'active')
        .map(({ id, name }) => ({ id, name })),
    }),
  ),
  http.get(`${BASE}/requests`, () => {
    const items = [...loadMaintenance().requests].reverse()
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.post(`${BASE}/requests`, async ({ request }) => {
    const body = await readJson(request)
    const me = currentUser(await mockStore.load(), Date.now())
    if (me === undefined) return unauthorizedReply()
    return reply(reportRequest(load(), body, me.name, today()))
  }),
  http.post(`${BASE}/requests/:id/assign`, async ({ request, params }) => {
    const body = await readJson(request)
    return reply(assignRequest(load(), String(params['id']), body, hrStore.load()))
  }),
  http.post(`${BASE}/requests/:id/complete`, async ({ request, params }) => {
    const body = await readJson(request)
    return reply(completeRequest(load(), String(params['id']), body, today()))
  }),
  http.get(`${BASE}/plans`, () => {
    const now = today()
    const items = [...loadMaintenance().plans]
      .sort((a, b) => a.nextDate.localeCompare(b.nextDate))
      .map((plan) => ({ ...plan, isOverdue: plan.nextDate < now }))
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.post(`${BASE}/plans`, async ({ request }) => {
    const body = await readJson(request)
    return reply(addPlan(load(), body))
  }),
  http.post(`${BASE}/plans/:id/complete`, async ({ request, params }) => {
    const body = await readJson(request)
    return reply(completePlan(load(), String(params['id']), body, today()))
  }),
  http.delete(`${BASE}/plans/:id`, ({ params }) => reply(removePlan(load(), String(params['id'])))),
]
