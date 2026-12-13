/** 유지보수 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다 */
import type { Asset, AssetState } from './asset-logic'
import type { HrState } from './hr-types'

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const MAINTENANCE_STATE_VERSION = 1

export interface RepairRequest {
  id: string
  assetId: string
  assetNumber: string
  assetName: string
  symptom: string
  reporterName: string
  reportedAt: string
  status: 'reported' | 'assigned' | 'done'
  workerName: string
  dueDate: string
  instruction: string
  result: string
  doneAt: string
}

export interface CheckPlan {
  id: string
  assetId: string
  assetNumber: string
  assetName: string
  title: string
  intervalMonths: number
  nextDate: string
  logs: { date: string; note: string }[]
}

export interface MaintenanceState {
  version: typeof MAINTENANCE_STATE_VERSION
  nextId: number
  requests: RepairRequest[]
  plans: CheckPlan[]
}

/** 고장 접수와 완료는 장비의 상태도 바꾼다 */
export interface MaintenanceData {
  maintenance: MaintenanceState
  assets: AssetState
}

export type MaintenanceFailure = { ok: false; status: 400 | 404 | 409; message: string }
export type MaintenanceResult = { ok: true; data: MaintenanceData } | MaintenanceFailure

const fail = (status: MaintenanceFailure['status'], message: string): MaintenanceFailure => ({ ok: false, status, message })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const field = (body: unknown, name: string, max = 200): string => {
  const value = isRecord(body) ? body[name] : undefined
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}
const isDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))

export function createMaintenanceState(): MaintenanceState {
  return { version: MAINTENANCE_STATE_VERSION, nextId: 1, requests: [], plans: [] }
}

/** `months`개월 뒤의 날짜. 그 달에 없는 날이면 마지막 날 */
function addMonths(date: string, months: number): string {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number)
  const lastDay = new Date(Date.UTC(year, month - 1 + months + 1, 0)).getUTCDate()
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, lastDay))).toISOString().slice(0, 10)
}

const usableAsset = (assets: AssetState, id: string): Asset | undefined =>
  assets.assets.find((asset) => asset.id === id && asset.status !== 'disposed')

/** 분실, 폐기한 장비의 상태는 건드리지 않는다 */
function setAssetStatus(assets: AssetState, id: string, from: Asset['status'], to: Asset['status']): AssetState {
  return { ...assets, assets: assets.assets.map((asset) => (asset.id === id && asset.status === from ? { ...asset, status: to } : asset)) }
}

const withRequest = (state: MaintenanceState, next: RepairRequest): MaintenanceState => ({
  ...state,
  requests: state.requests.map((request) => (request.id === next.id ? next : request)),
})

export function reportRequest(data: MaintenanceData, body: unknown, reporterName: string, today: string): MaintenanceResult {
  const asset = usableAsset(data.assets, field(body, 'assetId', 64))
  const symptom = field(body, 'symptom')
  if (asset === undefined) return fail(400, '장비를 골라 주세요.')
  if (symptom === '') return fail(400, '증상을 입력해 주세요.')
  const { maintenance } = data
  const added: RepairRequest = {
    id: `repair-${maintenance.nextId}`,
    assetId: asset.id,
    assetNumber: asset.number,
    assetName: asset.name,
    symptom,
    reporterName,
    reportedAt: today,
    status: 'reported',
    workerName: '',
    dueDate: '',
    instruction: '',
    result: '',
    doneAt: '',
  }
  return {
    ok: true,
    data: {
      assets: setAssetStatus(data.assets, asset.id, 'active', 'broken'),
      maintenance: { ...maintenance, nextId: maintenance.nextId + 1, requests: [...maintenance.requests, added] },
    },
  }
}

/** 작업 지시. 완료 전이면 담당자를 다시 정할 수 있다 */
export function assignRequest(data: MaintenanceData, id: string, body: unknown, hr: HrState): MaintenanceResult {
  const request = data.maintenance.requests.find((row) => row.id === id)
  if (request === undefined) return fail(404, '접수를 찾을 수 없습니다.')
  if (request.status === 'done') return fail(409, '완료한 접수는 바꿀 수 없습니다.')
  const worker = hr.employees.find((row) => row.id === field(body, 'workerId', 64) && row.status === 'active')
  const dueDate = field(body, 'dueDate', 10)
  if (worker === undefined) return fail(400, '작업자를 골라 주세요.')
  if (!isDate(dueDate)) return fail(400, '완료 예정일을 입력해 주세요.')
  const next: RepairRequest = { ...request, status: 'assigned', workerName: worker.name, dueDate, instruction: field(body, 'instruction') }
  return { ok: true, data: { ...data, maintenance: withRequest(data.maintenance, next) } }
}

/** 완료하면 그 장비에 남은 접수가 없을 때 사용 중으로 되돌린다 */
export function completeRequest(data: MaintenanceData, id: string, body: unknown, today: string): MaintenanceResult {
  const request = data.maintenance.requests.find((row) => row.id === id)
  if (request === undefined) return fail(404, '접수를 찾을 수 없습니다.')
  if (request.status !== 'assigned') return fail(409, '작업 지시한 접수만 완료할 수 있습니다.')
  const result = field(body, 'result')
  if (result === '') return fail(400, '처리 결과를 입력해 주세요.')
  const maintenance = withRequest(data.maintenance, { ...request, status: 'done', result, doneAt: today })
  const hasOpen = maintenance.requests.some((row) => row.assetId === request.assetId && row.status !== 'done')
  const assets = hasOpen ? data.assets : setAssetStatus(data.assets, request.assetId, 'broken', 'active')
  return { ok: true, data: { maintenance, assets } }
}

export function addPlan(data: MaintenanceData, body: unknown): MaintenanceResult {
  const asset = usableAsset(data.assets, field(body, 'assetId', 64))
  const title = field(body, 'title', 60)
  const nextDate = field(body, 'nextDate', 10)
  const interval = isRecord(body) ? Number(body['intervalMonths']) : 0
  if (asset === undefined) return fail(400, '장비를 골라 주세요.')
  if (title === '') return fail(400, '점검 이름을 입력해 주세요.')
  if (!Number.isInteger(interval) || interval < 1 || interval > 60) return fail(400, '주기는 1~60개월입니다.')
  if (!isDate(nextDate)) return fail(400, '첫 점검일을 입력해 주세요.')
  const { maintenance } = data
  const plan: CheckPlan = {
    id: `plan-${maintenance.nextId}`,
    assetId: asset.id,
    assetNumber: asset.number,
    assetName: asset.name,
    title,
    intervalMonths: interval,
    nextDate,
    logs: [],
  }
  return { ok: true, data: { ...data, maintenance: { ...maintenance, nextId: maintenance.nextId + 1, plans: [...maintenance.plans, plan] } } }
}

export function completePlan(data: MaintenanceData, id: string, body: unknown, today: string): MaintenanceResult {
  const plan = data.maintenance.plans.find((row) => row.id === id)
  if (plan === undefined) return fail(404, '점검을 찾을 수 없습니다.')
  const next: CheckPlan = {
    ...plan,
    nextDate: addMonths(today, plan.intervalMonths),
    logs: [...plan.logs, { date: today, note: field(body, 'note') }],
  }
  const plans = data.maintenance.plans.map((row) => (row.id === id ? next : row))
  return { ok: true, data: { ...data, maintenance: { ...data.maintenance, plans } } }
}

export function removePlan(data: MaintenanceData, id: string): MaintenanceResult {
  if (!data.maintenance.plans.some((row) => row.id === id)) return fail(404, '점검을 찾을 수 없습니다.')
  const plans = data.maintenance.plans.filter((row) => row.id !== id)
  return { ok: true, data: { ...data, maintenance: { ...data.maintenance, plans } } }
}
