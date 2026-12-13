/** 부서별 공급 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다 */
import type { HrState } from './hr-types'
import { releaseStock } from './inv-logic'
import type { InvRefs, InvState } from './inv-logic'

const MAX_QUANTITY = 10_000

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const SUPPLY_STATE_VERSION = 1

export interface SupplyRequest {
  id: string
  departmentName: string
  itemId: string
  itemName: string
  quantity: number
  note: string
  requesterName: string
  requestedAt: string
  status: 'requested' | 'issued' | 'rejected'
  handledAt: string
  /** 반려 사유 */
  reason: string
}

export interface SupplyState {
  version: typeof SUPPLY_STATE_VERSION
  items: SupplyRequest[]
}

/** 지급하면 재고도 바뀐다 */
export interface SupplyData {
  supply: SupplyState
  inv: InvState
}

export type SupplyFailure = { ok: false; status: 400 | 404 | 409; message: string }
export type SupplyResult = { ok: true; data: SupplyData } | SupplyFailure

const fail = (status: SupplyFailure['status'], message: string): SupplyFailure => ({ ok: false, status, message })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const text = (value: unknown): string => (typeof value === 'string' ? value.trim().slice(0, 200) : '')

export function createSupplyState(): SupplyState {
  return { version: SUPPLY_STATE_VERSION, items: [] }
}

/** 지급에 쓸 수 있는 재고 줄. 유효기간이 지난 것은 빼고, 먼저 끝나는 것부터 */
function usableStocks(inv: InvState, itemId: string, today: string) {
  return inv.stocks
    .filter((stock) => stock.itemId === itemId && stock.quantity > 0 && stock.expiryDate >= today)
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
}

export const availableQuantity = (inv: InvState, itemId: string, today: string): number =>
  usableStocks(inv, itemId, today).reduce((sum, stock) => sum + stock.quantity, 0)

export function requestSupply(
  data: SupplyData,
  refs: InvRefs,
  hr: HrState,
  body: unknown,
  requesterName: string,
  today: string,
): SupplyResult {
  if (!isRecord(body)) return fail(400, '요청 본문을 읽을 수 없습니다.')
  const department = hr.departments.find((row) => row.id === body['departmentId'] && row.active)
  const item = refs.items.find((row) => row.id === body['itemId'] && row.active)
  const quantity = Number(body['quantity'])
  if (department === undefined) return fail(400, '부서를 골라 주세요.')
  if (item === undefined) return fail(400, '품목을 골라 주세요.')
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) return fail(400, '수량을 확인해 주세요.')
  const added: SupplyRequest = {
    id: `supply-${data.supply.items.length + 1}`,
    departmentName: department.name,
    itemId: item.id,
    itemName: item.name,
    quantity,
    note: text(body['note']),
    requesterName,
    requestedAt: today,
    status: 'requested',
    handledAt: '',
    reason: '',
  }
  return { ok: true, data: { ...data, supply: { ...data.supply, items: [...data.supply.items, added] } } }
}

function findWaiting(state: SupplyState, id: string): SupplyRequest | SupplyFailure {
  const request = state.items.find((row) => row.id === id)
  if (request === undefined) return fail(404, '요청을 찾을 수 없습니다.')
  return request.status === 'requested' ? request : fail(409, '이미 처리한 요청입니다.')
}

const replace = (state: SupplyState, next: SupplyRequest): SupplyState => ({
  ...state,
  items: state.items.map((row) => (row.id === next.id ? next : row)),
})

/** 유효기간이 먼저 끝나는 재고부터 출고한다. 모자라면 아무것도 바꾸지 않는다 */
export function issueSupply(data: SupplyData, refs: InvRefs, id: string, now: Date = new Date()): SupplyResult {
  const request = findWaiting(data.supply, id)
  if ('ok' in request) return request
  const today = now.toLocaleDateString('sv-SE')
  const shortage = request.quantity - availableQuantity(data.inv, request.itemId, today)
  if (shortage > 0) return fail(409, `${request.itemName} 재고가 ${shortage}개 부족합니다.`)
  let inv = data.inv
  let remaining = request.quantity
  for (const stock of usableStocks(data.inv, request.itemId, today)) {
    if (remaining === 0) break
    const quantity = Math.min(remaining, stock.quantity)
    const body = { type: 'release', stockId: stock.id, quantity, partnerId: null, reason: `부서 공급: ${request.departmentName}` }
    const released = releaseStock(inv, refs, body, now)
    if (!released.ok) return fail(409, released.message)
    inv = released.state
    remaining -= quantity
  }
  return { ok: true, data: { inv, supply: replace(data.supply, { ...request, status: 'issued', handledAt: today }) } }
}

export function rejectSupply(data: SupplyData, id: string, body: unknown, today: string): SupplyResult {
  const request = findWaiting(data.supply, id)
  if ('ok' in request) return request
  const reason = isRecord(body) ? text(body['reason']) : ''
  if (reason === '') return fail(400, '반려 사유를 입력해 주세요.')
  const next: SupplyRequest = { ...request, status: 'rejected', reason, handledAt: today }
  return { ok: true, data: { ...data, supply: replace(data.supply, next) } }
}

/** 그 달에 지급한 수량을 부서와 품목별로 더한다 */
export function usageByDepartment(state: SupplyState, month: string) {
  const totals = new Map<string, { departmentName: string; itemName: string; quantity: number }>()
  for (const row of state.items) {
    if (row.status !== 'issued' || !row.handledAt.startsWith(month)) continue
    const key = `${row.departmentName}\n${row.itemId}`
    const quantity = (totals.get(key)?.quantity ?? 0) + row.quantity
    totals.set(key, { departmentName: row.departmentName, itemName: row.itemName, quantity })
  }
  return [...totals.values()].sort((a, b) => a.departmentName.localeCompare(b.departmentName) || a.itemName.localeCompare(b.itemName))
}
