/** 장비·자산 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다 */
import type { HrState } from './hr-types'

const CATEGORIES = ['medical', 'it', 'furniture', 'supply', 'other'] as const
const EDITABLE_STATUSES = ['active', 'broken', 'lost'] as const
const AUDIT_RESULTS = ['unchecked', 'ok', 'broken', 'lost'] as const

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const ASSET_STATE_VERSION = 1

export interface AssetMove {
  date: string
  from: string
  to: string
}

export interface Asset {
  id: string
  number: string
  name: string
  category: (typeof CATEGORIES)[number]
  departmentId: string
  location: string
  /** 담당자가 없으면 빈 글자 */
  managerId: string
  purchasedAt: string
  memo: string
  status: (typeof EDITABLE_STATUSES)[number] | 'disposed'
  moves: AssetMove[]
}

export interface AuditEntry {
  assetId: string
  number: string
  name: string
  /** 실사를 시작할 때의 위치 */
  place: string
  result: (typeof AUDIT_RESULTS)[number]
}

export interface Audit {
  id: string
  title: string
  startedAt: string
  /** 진행 중이면 null */
  closedAt: string | null
  entries: AuditEntry[]
}

export interface AssetState {
  version: typeof ASSET_STATE_VERSION
  nextAsset: number
  nextAudit: number
  assets: Asset[]
  audits: Audit[]
}

export type AssetFailure = { ok: false; status: 400 | 404 | 409; message: string }
export type AssetResult = { ok: true; state: AssetState; id: string } | AssetFailure

const fail = (status: AssetFailure['status'], message: string): AssetFailure => ({ ok: false, status, message })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (value: unknown, max: number): string => (typeof value === 'string' ? value.trim().slice(0, max) : '')

export function createAssetState(): AssetState {
  return { version: ASSET_STATE_VERSION, nextAsset: 1, nextAudit: 1, assets: [], audits: [] }
}

const placeOf = (hr: HrState, asset: Pick<Asset, 'departmentId' | 'location'>): string =>
  `${hr.departments.find((row) => row.id === asset.departmentId)?.name ?? ''} ${asset.location}`.trim()

const replaceAsset = (state: AssetState, next: Asset): AssetState => ({
  ...state,
  assets: state.assets.map((asset) => (asset.id === next.id ? next : asset)),
})

/** `id`가 null이면 새로 등록한다. 위치가 바뀌면 이동 기록을 남긴다 */
export function saveAsset(state: AssetState, hr: HrState, id: string | null, body: unknown, today: string): AssetResult {
  const current = id === null ? undefined : state.assets.find((asset) => asset.id === id)
  if (id !== null && current === undefined) return fail(404, '자산을 찾을 수 없습니다.')
  if (current?.status === 'disposed') return fail(409, '폐기한 자산은 수정할 수 없습니다.')
  if (!isRecord(body)) return fail(400, '요청 본문을 읽을 수 없습니다.')
  const name = text(body['name'], 60)
  const category = CATEGORIES.find((value) => value === body['category'])
  const status = EDITABLE_STATUSES.find((value) => value === body['status'])
  if (name === '') return fail(400, '이름을 입력해 주세요.')
  if (category === undefined) return fail(400, '종류를 골라 주세요.')
  if (status === undefined) return fail(400, '상태를 골라 주세요.')
  const departmentId = text(body['departmentId'], 64)
  // 이미 지정된 부서, 담당자는 그 뒤에 사용 중지나 퇴사가 되어도 그대로 둘 수 있다
  const isDepartmentOk = departmentId === current?.departmentId || hr.departments.some((row) => row.id === departmentId && row.active)
  if (!isDepartmentOk) return fail(400, '사용 중인 부서를 골라 주세요.')
  const managerId = text(body['managerId'], 64)
  const isManagerOk =
    managerId === '' || managerId === current?.managerId || hr.employees.some((row) => row.id === managerId && row.status === 'active')
  if (!isManagerOk) return fail(400, '재직 중인 직원을 골라 주세요.')
  const values = {
    name,
    category,
    status,
    departmentId,
    managerId,
    location: text(body['location'], 60),
    purchasedAt: text(body['purchasedAt'], 10),
    memo: text(body['memo'], 200),
  }

  if (current === undefined) {
    const added: Asset = { ...values, id: `asset-${state.nextAsset}`, number: `AST-${String(state.nextAsset).padStart(4, '0')}`, moves: [] }
    return { ok: true, id: added.id, state: { ...state, nextAsset: state.nextAsset + 1, assets: [...state.assets, added] } }
  }
  const isMoved = current.departmentId !== values.departmentId || current.location !== values.location
  const moves = isMoved ? [...current.moves, { date: today, from: placeOf(hr, current), to: placeOf(hr, values) }] : current.moves
  return { ok: true, id: current.id, state: replaceAsset(state, { ...current, ...values, moves }) }
}

/** 자산은 지우지 않고 폐기한다. 진행 중인 실사에서는 뺀다 */
export function disposeAsset(state: AssetState, id: string): AssetResult {
  const asset = state.assets.find((row) => row.id === id)
  if (asset === undefined) return fail(404, '자산을 찾을 수 없습니다.')
  if (asset.status === 'disposed') return fail(409, '이미 폐기한 자산입니다.')
  const audits = state.audits.map((audit) =>
    audit.closedAt === null ? { ...audit, entries: audit.entries.filter((entry) => entry.assetId !== id) } : audit,
  )
  return { ok: true, id, state: { ...replaceAsset(state, { ...asset, status: 'disposed' }), audits } }
}

export function startAudit(state: AssetState, body: unknown, hr: HrState, today: string): AssetResult {
  const title = isRecord(body) ? text(body['title'], 60) : ''
  if (title === '') return fail(400, '실사 이름을 입력해 주세요.')
  if (state.audits.some((audit) => audit.closedAt === null)) return fail(409, '진행 중인 실사를 먼저 마감해 주세요.')
  const targets = state.assets.filter((asset) => asset.status !== 'disposed')
  if (targets.length === 0) return fail(409, '실사할 자산이 없습니다.')
  const audit: Audit = {
    id: `audit-${state.nextAudit}`,
    title,
    startedAt: today,
    closedAt: null,
    entries: targets.map((asset) => ({
      assetId: asset.id,
      number: asset.number,
      name: asset.name,
      place: placeOf(hr, asset),
      result: 'unchecked',
    })),
  }
  return { ok: true, id: audit.id, state: { ...state, nextAudit: state.nextAudit + 1, audits: [...state.audits, audit] } }
}

function openAudit(state: AssetState, id: string): Audit | AssetFailure {
  const audit = state.audits.find((row) => row.id === id)
  if (audit === undefined) return fail(404, '실사를 찾을 수 없습니다.')
  return audit.closedAt === null ? audit : fail(409, '마감한 실사는 고칠 수 없습니다.')
}

const replaceAudit = (state: AssetState, next: Audit): AssetState => ({
  ...state,
  audits: state.audits.map((audit) => (audit.id === next.id ? next : audit)),
})

export function markAudit(state: AssetState, id: string, body: unknown): AssetResult {
  const audit = openAudit(state, id)
  if ('ok' in audit) return audit
  const result = AUDIT_RESULTS.find((value) => isRecord(body) && value === body['result'])
  const assetId = isRecord(body) ? body['assetId'] : undefined
  if (result === undefined || !audit.entries.some((entry) => entry.assetId === assetId)) return fail(400, '실사 대상과 결과를 확인해 주세요.')
  const entries = audit.entries.map((entry) => (entry.assetId === assetId ? { ...entry, result } : entry))
  return { ok: true, id, state: replaceAudit(state, { ...audit, entries }) }
}

/** 마감하면 분실, 고장으로 표시한 자산의 상태가 바뀐다 */
export function closeAudit(state: AssetState, id: string, today: string): AssetResult {
  const audit = openAudit(state, id)
  if ('ok' in audit) return audit
  const assets = state.assets.map((asset): Asset => {
    const result = audit.entries.find((entry) => entry.assetId === asset.id)?.result
    return result === 'lost' || result === 'broken' ? { ...asset, status: result } : asset
  })
  return { ok: true, id, state: { ...replaceAudit(state, { ...audit, closedAt: today }), assets } }
}
