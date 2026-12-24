import type { InvOrder, InvRefs, InvResult, InvState } from './inv-logic'
import { isRecord, text as trimmed } from './mock-values'
import { todayKey } from '../../utils/date-key'

const MAX_QUANTITY = 1_000_000

const fail = (status: 400 | 404 | 409, message: string) => ({ ok: false as const, status, message })

/** 화면에 내려 주는 발주 목록(최근 것부터). 품목 이름은 지금 값을 쓴다 */
export function listOrders(state: InvState, refs: InvRefs) {
  const items = [...state.orders].reverse().map((order) => {
    const item = refs.items.find((candidate) => candidate.id === order.itemId)
    return { ...order, itemCode: item?.itemCode ?? '', itemName: item?.name ?? '' }
  })
  return { items, totalCount: items.length }
}

export function createOrder(state: InvState, refs: InvRefs, body: unknown, now: Date = new Date()): InvResult<null> {
  const supplierName = isRecord(body) ? trimmed(body['supplierName']) : ''
  if (supplierName === '' || supplierName.length > 50) return fail(400, '거래처 이름을 확인해 주세요.')
  const item = refs.items.find((candidate) => isRecord(body) && candidate.id === body['itemId'])
  if (item === undefined || !item.active) return fail(400, '사용 중인 품목을 골라 주세요.')
  const quantity = isRecord(body) ? body['quantity'] : undefined
  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    return fail(400, '수량을 확인해 주세요.')
  }
  const order: InvOrder = {
    id: `po-${state.nextId}`,
    orderNumber: `PO-${String(state.nextId).padStart(4, '0')}`,
    supplierName,
    itemId: item.id,
    quantity,
    receivedQuantity: 0,
    orderedAt: todayKey(now),
    status: 'open',
  }
  return { ok: true, value: null, state: { ...state, nextId: state.nextId + 1, orders: [...state.orders, order] } }
}

/** 하나도 받지 않은 발주만 취소할 수 있다 */
export function cancelOrder(state: InvState, id: string): InvResult<null> {
  const order = state.orders.find((candidate) => candidate.id === id)
  if (order === undefined) return fail(404, '발주를 찾을 수 없습니다.')
  if (order.status !== 'open' || order.receivedQuantity > 0) return fail(409, '입고가 시작됐거나 끝난 발주는 취소할 수 없습니다.')
  const orders = state.orders.map((candidate) => (candidate.id === id ? { ...candidate, status: 'cancelled' as const } : candidate))
  return { ok: true, value: null, state: { ...state, orders } }
}

/** 발주에 대한 입고를 반영한다. 품목이 같아야 하고 남은 수량을 넘을 수 없다 */
export function applyOrderReceipt(
  orders: readonly InvOrder[],
  orderId: string,
  itemId: string,
  quantity: number,
): { ok: true; orders: InvOrder[] } | ReturnType<typeof fail> {
  const order = orders.find((candidate) => candidate.id === orderId)
  if (order === undefined) return fail(404, '발주를 찾을 수 없습니다.')
  if (order.status !== 'open') return fail(409, '이미 끝났거나 취소한 발주입니다.')
  if (order.itemId !== itemId) return fail(400, '발주한 품목과 다릅니다.')
  const received = order.receivedQuantity + quantity
  if (received > order.quantity) return fail(409, '발주의 남은 수량보다 많이 받을 수 없습니다.')
  const next: InvOrder = { ...order, receivedQuantity: received, status: received === order.quantity ? 'done' : 'open' }
  return { ok: true, orders: orders.map((candidate) => (candidate.id === orderId ? next : candidate)) }
}
