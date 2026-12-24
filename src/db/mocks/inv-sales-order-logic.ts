import type { InvRefs, InvResult, InvSale, InvSalesOrder, InvState } from './inv-logic'
import { includesText } from './md-logic'
import { isRecord, text as trimmed } from './mock-values'
import { todayKey } from '../../utils/date-key'

const MAX_QUANTITY = 1_000_000
const MAX_PRICE = 999_999_999_999

const fail = (status: 400 | 404 | 409, message: string) => ({ ok: false as const, status, message })

const isCount = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max

/** 화면에 내려 주는 수주 목록(최근 것부터). 쓸 수 있는 재고는 유효기간이 지나지 않은 것만 센다 */
export function listSalesOrders(state: InvState, refs: InvRefs, today: string = todayKey()) {
  const items = [...state.salesOrders].reverse().map((order) => {
    const item = refs.items.find((candidate) => candidate.id === order.itemId)
    const availableQuantity = state.stocks
      .filter((stock) => stock.itemId === order.itemId && stock.expiryDate >= today)
      .reduce((sum, stock) => sum + stock.quantity, 0)
    return { ...order, itemCode: item?.itemCode ?? '', itemName: item?.name ?? '', availableQuantity }
  })
  return { items, totalCount: items.length }
}

/** 수주를 등록한다. 재고가 모자라도 받고, 출고할 때 재고만큼만 나간다 */
export function createSalesOrder(state: InvState, refs: InvRefs, body: unknown, now: Date = new Date()): InvResult<null> {
  if (!isRecord(body)) return fail(400, '요청 본문을 읽을 수 없습니다.')
  const customerName = trimmed(body['customerName'])
  if (customerName === '' || customerName.length > 50) return fail(400, '거래처 이름을 확인해 주세요.')
  const item = refs.items.find((candidate) => candidate.id === body['itemId'])
  if (item === undefined || !item.active) return fail(400, '사용 중인 품목을 골라 주세요.')
  const { quantity, unitPrice } = body
  if (!isCount(quantity, 1, MAX_QUANTITY)) return fail(400, '수량을 확인해 주세요.')
  if (!isCount(unitPrice, 0, MAX_PRICE)) return fail(400, '단가를 확인해 주세요.')
  const order: InvSalesOrder = {
    id: `so-${state.nextId}`,
    orderNumber: `SO-${String(state.nextId).padStart(4, '0')}`,
    customerName,
    itemId: item.id,
    quantity,
    shippedQuantity: 0,
    unitPrice,
    orderedAt: todayKey(now),
    status: 'open',
  }
  return { ok: true, value: null, state: { ...state, nextId: state.nextId + 1, salesOrders: [...state.salesOrders, order] } }
}

/** 하나도 보내지 않은 수주만 취소할 수 있다 */
export function cancelSalesOrder(state: InvState, id: string): InvResult<null> {
  const order = state.salesOrders.find((candidate) => candidate.id === id)
  if (order === undefined) return fail(404, '수주를 찾을 수 없습니다.')
  if (order.status !== 'open' || order.shippedQuantity > 0) return fail(409, '출고가 시작됐거나 끝난 수주는 취소할 수 없습니다.')
  const salesOrders = state.salesOrders.map((candidate) =>
    candidate.id === id ? { ...candidate, status: 'cancelled' as const } : candidate,
  )
  return { ok: true, value: null, state: { ...state, salesOrders } }
}

/** 수주에 대한 출고를 반영하고 매출 한 줄을 만든다. 품목이 같아야 하고 남은 수량을 넘을 수 없다 */
export function applySalesShipment(
  state: Pick<InvState, 'salesOrders' | 'sales'>,
  orderId: string,
  item: { id: string; itemCode: string; name: string },
  quantity: number,
  shippedAt: string,
): { ok: true; salesOrders: InvSalesOrder[]; sales: InvSale[] } | ReturnType<typeof fail> {
  const order = state.salesOrders.find((candidate) => candidate.id === orderId)
  if (order === undefined) return fail(404, '수주를 찾을 수 없습니다.')
  if (order.status !== 'open') return fail(409, '이미 끝났거나 취소한 수주입니다.')
  if (order.itemId !== item.id) return fail(400, '주문한 품목과 다릅니다.')
  const shipped = order.shippedQuantity + quantity
  if (shipped > order.quantity) return fail(409, '주문의 남은 수량보다 많이 보낼 수 없습니다.')
  const next: InvSalesOrder = { ...order, shippedQuantity: shipped, status: shipped === order.quantity ? 'done' : 'open' }
  const sale: InvSale = {
    id: `sale-${state.sales.length + 1}`,
    shippedAt,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    itemCode: item.itemCode,
    itemName: item.name,
    quantity,
    unitPrice: order.unitPrice,
    amount: quantity * order.unitPrice,
  }
  return {
    ok: true,
    salesOrders: state.salesOrders.map((candidate) => (candidate.id === orderId ? next : candidate)),
    sales: [...state.sales, sale],
  }
}

/** 매출 현황(최근 것부터). 기간(from, to)과 거래처 이름(customer)으로 좁히고 합계를 함께 준다 */
export function listSales(state: InvState, params: URLSearchParams) {
  const [from, to] = [params.get('from') ?? '', params.get('to') ?? '']
  const customer = (params.get('customer') ?? '').trim().toLowerCase()
  const items = [...state.sales]
    .reverse()
    .filter(
      (sale) =>
        (from === '' || sale.shippedAt >= from) &&
        (to === '' || sale.shippedAt <= to) &&
        (customer === '' || includesText(sale.customerName, customer)),
    )
  return { items, totalCount: items.length, totalAmount: items.reduce((sum, sale) => sum + sale.amount, 0) }
}
