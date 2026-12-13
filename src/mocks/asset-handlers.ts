import { http, HttpResponse } from 'msw'
import { closeAudit, disposeAsset, markAudit, saveAsset, startAudit } from './asset-logic'
import type { Asset, AssetResult } from './asset-logic'
import { loadAssets, saveAssets } from './asset-store'
import { hrStore } from './hr-handler-utils'
import { API_BASE_URL } from './mock-config'
import { errorReply } from './mock-reply'

const ASSETS = `${API_BASE_URL}/assets`
const AUDITS = `${API_BASE_URL}/asset-audits`

const readJson = (request: Request): Promise<unknown> => request.json().catch(() => undefined)

function today(now: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function reply(result: AssetResult, status = 200) {
  if (!result.ok) return errorReply(result.status, result.message)
  saveAssets(result.state)
  return HttpResponse.json({ id: result.id }, { status })
}

function toResponse(asset: Asset) {
  const hr = hrStore.load()
  return {
    ...asset,
    departmentName: hr.departments.find((row) => row.id === asset.departmentId)?.name ?? '',
    managerName: hr.employees.find((row) => row.id === asset.managerId)?.name ?? '',
  }
}

export const assetHandlers = [
  http.get(`${ASSETS}/options`, () => {
    const hr = hrStore.load()
    return HttpResponse.json({
      departments: hr.departments.filter((row) => row.active).map(({ id, name }) => ({ id, name })),
      employees: hr.employees.filter((row) => row.status === 'active').map(({ id, name }) => ({ id, name })),
    })
  }),
  http.get(ASSETS, ({ request }) => {
    const params = new URL(request.url).searchParams
    const keyword = (params.get('q') ?? '').trim().toLowerCase()
    const matches = (name: 'category' | 'departmentId' | 'status', value: string) => (params.get(name) ?? '') === '' || params.get(name) === value
    const items = loadAssets()
      .assets.filter(
        (asset) =>
          `${asset.number} ${asset.name}`.toLowerCase().includes(keyword) &&
          matches('category', asset.category) &&
          matches('departmentId', asset.departmentId) &&
          matches('status', asset.status),
      )
      .map(toResponse)
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.get(`${ASSETS}/:id`, ({ params }) => {
    const asset = loadAssets().assets.find((row) => row.id === params['id'])
    return asset === undefined ? errorReply(404, '자산을 찾을 수 없습니다.') : HttpResponse.json(toResponse(asset))
  }),
  http.post(ASSETS, async ({ request }) => {
    const body = await readJson(request)
    return reply(saveAsset(loadAssets(), hrStore.load(), null, body, today()), 201)
  }),
  http.put(`${ASSETS}/:id`, async ({ request, params }) => {
    const body = await readJson(request)
    return reply(saveAsset(loadAssets(), hrStore.load(), String(params['id']), body, today()))
  }),
  http.post(`${ASSETS}/:id/dispose`, ({ params }) => reply(disposeAsset(loadAssets(), String(params['id'])))),
  http.get(AUDITS, () => {
    const items = [...loadAssets().audits].reverse()
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.post(AUDITS, async ({ request }) => {
    const body = await readJson(request)
    return reply(startAudit(loadAssets(), body, hrStore.load(), today()), 201)
  }),
  http.post(`${AUDITS}/:id/entries`, async ({ request, params }) => {
    const body = await readJson(request)
    return reply(markAudit(loadAssets(), String(params['id']), body))
  }),
  http.post(`${AUDITS}/:id/close`, ({ params }) => reply(closeAudit(loadAssets(), String(params['id']), today()))),
]
