import { includesText, isValidDateText, isValidId, paginate, readPaging, readSortQuery, sortRows, todayText } from './md-logic'
import { applyOrderReceipt } from './inv-order-logic'
import { applySalesShipment } from './inv-sales-order-logic'
import { SEED_PLACES } from './inv-seed-places'
import { isRecord, text as trimmed } from './mock-values'

/** 재고 목 데이터의 저장 형식 버전. 모양을 바꾸면 올려서 옛 저장 데이터를 버린다 */
export const INV_STATE_VERSION = 3

const CONDITIONS = ['ambient', 'cold', 'frozen'] as const
const CODE_PATTERN = /^[A-Za-z0-9_-]{1,20}$/
const LOT_PATTERN = /^[A-Za-z0-9._-]{1,30}$/
const MAX_QUANTITY = 1_000_000
const EXPIRY_WARNING_DAYS = 90
const DAY_MS = 86_400_000
const SORT_KEYS = ['itemName', 'lotNumber', 'expiryDate', 'quantity'] as const

export interface InvLocation {
  id: string
  name: string
  condition: (typeof CONDITIONS)[number]
  active: boolean
}

export interface InvWarehouse {
  id: string
  code: string
  name: string
  active: boolean
  locations: InvLocation[]
}

/** 재고 한 줄: 품목 × 제조번호 × 보관 위치 */
export interface InvStock {
  id: string
  itemId: string
  lotNumber: string
  expiryDate: string
  warehouseId: string
  locationId: string
  quantity: number
}

export interface InvMovement {
  id: string
  type: 'receive' | 'release' | 'transfer' | 'adjust'
  itemCode: string
  itemName: string
  lotNumber: string
  quantity: number
  occurredAt: string
  actor: string
  reason: string
  partnerName: string | null
}

export interface InvOrder {
  id: string
  orderNumber: string
  supplierName: string
  itemId: string
  quantity: number
  receivedQuantity: number
  orderedAt: string
  status: 'open' | 'done' | 'cancelled'
}

export interface InvSalesOrder {
  id: string
  orderNumber: string
  customerName: string
  itemId: string
  quantity: number
  shippedQuantity: number
  unitPrice: number
  orderedAt: string
  status: 'open' | 'done' | 'cancelled'
}

/** 수주에 대해 출고한 한 번. 금액은 출고 수량 × 수주 단가 */
export interface InvSale {
  id: string
  shippedAt: string
  orderNumber: string
  customerName: string
  itemCode: string
  itemName: string
  quantity: number
  unitPrice: number
  amount: number
}

export interface InvState {
  version: typeof INV_STATE_VERSION
  nextId: number
  warehouses: InvWarehouse[]
  stocks: InvStock[]
  movements: InvMovement[]
  orders: InvOrder[]
  salesOrders: InvSalesOrder[]
  sales: InvSale[]
  /** 품목 id별 안전재고 */
  safety: Record<string, number>
}

/** 재고가 참조하는 품목과 거래처. 기준 정보 목 데이터에서 읽어 넘긴다 */
export interface InvRefs {
  items: { id: string; itemCode: string; name: string; active: boolean; type?: string }[]
  partners: { id: string; name: string; active: boolean }[]
}

export type InvFailure = { ok: false; status: 400 | 404 | 409; message: string }
export type InvResult<T> = { ok: true; state: InvState; value: T } | InvFailure

const fail = (status: InvFailure['status'], message: string): InvFailure => ({ ok: false, status, message })

const addDays = (today: string, days: number): string =>
  new Date(Date.parse(`${today}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)

/** 예시 데이터. 유효기간은 오늘 기준이라 임박, 만료 표시를 바로 볼 수 있다 */
export function createSeedInvState(refs: InvRefs, today: string = todayText()): InvState {
  const warehouses: InvWarehouse[] = [
    {
      id: 'w-1',
      code: 'WH01',
      name: SEED_PLACES.main,
      active: true,
      locations: [
        { id: 'l-1', name: SEED_PLACES.shelf, condition: 'ambient', active: true },
        { id: 'l-2', name: SEED_PLACES.cold, condition: 'cold', active: true },
      ],
    },
    {
      id: 'w-2',
      code: 'WH02',
      name: SEED_PLACES.branch,
      active: true,
      locations: [{ id: 'l-3', name: SEED_PLACES.branchShelf, condition: 'ambient', active: true }],
    },
  ]
  /** [수량, 유효기간까지 남은 일수, 창고, 위치, 안전재고] */
  const rows: Array<[number, number, string, string, number]> = [
    [120, 400, 'w-1', 'l-1', 100],
    [30, 45, 'w-1', 'l-2', 50],
    [200, 700, 'w-2', 'l-3', 80],
    [15, -3, 'w-1', 'l-2', 10],
    [60, 200, 'w-1', 'l-1', 100],
  ]
  const stocks: InvStock[] = []
  const movements: InvMovement[] = []
  const safety: Record<string, number> = {}
  refs.items
    .filter((item) => item.active)
    .slice(0, rows.length)
    .forEach((item, index) => {
      const row = rows[index]
      if (row === undefined) return
      const [quantity, days, warehouseId, locationId, safetyStock] = row
      const lotNumber = `LOT-${2601 + index}`
      safety[item.id] = safetyStock
      stocks.push({ id: `s-${index + 1}`, itemId: item.id, lotNumber, expiryDate: addDays(today, days), warehouseId, locationId, quantity })
      movements.push({
        id: `m-${index + 1}`,
        type: 'receive',
        itemCode: item.itemCode,
        itemName: item.name,
        lotNumber,
        quantity,
        occurredAt: `${addDays(today, index - rows.length)} 10:00`,
        actor: '시험 사용자',
        reason: '초기 입고',
        partnerName: null,
      })
    })
  return { version: INV_STATE_VERSION, nextId: 100, warehouses, stocks, movements, orders: [], salesOrders: [], sales: [], safety }
}

export function addWarehouse(state: InvState, body: unknown): InvResult<InvWarehouse> {
  const code = isRecord(body) ? trimmed(body['code']) : ''
  const name = isRecord(body) ? trimmed(body['name']) : ''
  if (!CODE_PATTERN.test(code) || name === '' || name.length > 50) return fail(400, '창고 코드와 이름을 확인해 주세요.')
  if (state.warehouses.some((warehouse) => warehouse.code.toLowerCase() === code.toLowerCase()))
    return fail(409, '이미 있는 창고 코드입니다.')
  const value: InvWarehouse = { id: `w-${state.nextId}`, code, name, active: true, locations: [] }
  return { ok: true, value, state: { ...state, nextId: state.nextId + 1, warehouses: [...state.warehouses, value] } }
}

function replaceWarehouse(state: InvState, value: InvWarehouse): InvState {
  return { ...state, warehouses: state.warehouses.map((warehouse) => (warehouse.id === value.id ? value : warehouse)) }
}

export function setWarehouseActive(state: InvState, id: string, body: unknown): InvResult<InvWarehouse> {
  const warehouse = state.warehouses.find((candidate) => candidate.id === id)
  if (warehouse === undefined) return fail(404, '창고를 찾을 수 없습니다.')
  if (!isRecord(body) || typeof body['active'] !== 'boolean') return fail(400, '사용 여부를 확인해 주세요.')
  const value = { ...warehouse, active: body['active'] }
  return { ok: true, value, state: replaceWarehouse(state, value) }
}

export function addLocation(state: InvState, warehouseId: string, body: unknown): InvResult<InvWarehouse> {
  const warehouse = state.warehouses.find((candidate) => candidate.id === warehouseId)
  if (warehouse === undefined) return fail(404, '창고를 찾을 수 없습니다.')
  if (!warehouse.active) return fail(409, '폐지한 창고에는 위치를 추가할 수 없습니다.')
  const name = isRecord(body) ? trimmed(body['name']) : ''
  const condition = CONDITIONS.find((value) => isRecord(body) && body['condition'] === value)
  if (name === '' || name.length > 30 || condition === undefined) return fail(400, '위치 이름과 보관 조건을 확인해 주세요.')
  const location: InvLocation = { id: `l-${state.nextId}`, name, condition, active: true }
  const value = { ...warehouse, locations: [...warehouse.locations, location] }
  return { ok: true, value, state: { ...replaceWarehouse(state, value), nextId: state.nextId + 1 } }
}

export function listStocks(state: InvState, refs: InvRefs, params: URLSearchParams, today: string = todayText()) {
  const paging = readPaging(params)
  const sort = readSortQuery(params, SORT_KEYS)
  if (paging === undefined || sort === undefined) return fail(400, '요청 조건을 확인해 주세요.')
  const keyword = (name: string) => (params.get(name) ?? '').trim().toLowerCase()
  const [item, lot, warehouseName] = [keyword('item'), keyword('lot'), keyword('warehouse')]
  const totals = new Map<string, number>()
  state.stocks.forEach((stock) => totals.set(stock.itemId, (totals.get(stock.itemId) ?? 0) + stock.quantity))
  const expiryLimit = addDays(today, EXPIRY_WARNING_DAYS)

  const rows = state.stocks.map((stock) => {
    const found = refs.items.find((candidate) => candidate.id === stock.itemId)
    const warehouse = state.warehouses.find((candidate) => candidate.id === stock.warehouseId)
    return {
      id: stock.id,
      itemId: stock.itemId,
      itemCode: found?.itemCode ?? '',
      itemName: found?.name ?? '',
      lotNumber: stock.lotNumber,
      expiryDate: stock.expiryDate,
      warehouseId: stock.warehouseId,
      warehouseName: warehouse?.name ?? '',
      locationName: warehouse?.locations.find((location) => location.id === stock.locationId)?.name ?? '',
      quantity: stock.quantity,
      itemQuantity: totals.get(stock.itemId) ?? 0,
      safetyStock: state.safety[stock.itemId] ?? null,
    }
  })
  const filtered = rows.filter(
    (row) =>
      (item === '' || includesText(row.itemName, item) || includesText(row.itemCode, item)) &&
      (lot === '' || includesText(row.lotNumber, lot)) &&
      (warehouseName === '' || includesText(row.warehouseName, warehouseName)) &&
      (params.get('expiring') !== 'true' || row.expiryDate <= expiryLimit) &&
      (params.get('shortage') !== 'true' || (row.safetyStock !== null && row.itemQuantity < row.safetyStock)),
  )
  const sorted = sortRows(filtered, sort, (row, key) => {
    if (key === 'quantity') return row.quantity
    if (key === 'lotNumber') return row.lotNumber
    return key === 'expiryDate' ? row.expiryDate : row.itemName
  })
  return paginate(sorted, paging.page, paging.size)
}

export function listMovements(state: InvState, params: URLSearchParams) {
  const paging = readPaging(params)
  if (paging === undefined) return fail(400, '요청 조건을 확인해 주세요.')
  return paginate([...state.movements].reverse(), paging.page, paging.size)
}

/** 입고 등록. 같은 품목, 제조번호, 위치의 재고가 있으면 수량을 더하고 이력을 남긴다 */
export function receiveStock(state: InvState, refs: InvRefs, body: unknown, now: Date = new Date()): InvResult<null> {
  if (!isRecord(body) || body['type'] !== 'receive') return fail(400, '요청 본문을 읽을 수 없습니다.')
  const item = refs.items.find((candidate) => candidate.id === body['itemId'])
  if (item === undefined || !item.active) return fail(400, '사용 중인 품목을 골라 주세요.')
  const lotNumber = trimmed(body['lotNumber'])
  if (!LOT_PATTERN.test(lotNumber)) return fail(400, '제조번호를 확인해 주세요.')
  const quantity = body['quantity']
  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    return fail(400, '수량을 확인해 주세요.')
  }
  const expiryDate = trimmed(body['expiryDate'])
  if (!isValidDateText(expiryDate)) return fail(400, '유효기간을 확인해 주세요.')
  if (expiryDate < todayText(now)) return fail(400, '유효기간이 지난 재고는 입고할 수 없습니다.')
  const manufactureDate = trimmed(body['manufactureDate'])
  if (manufactureDate !== '' && (!isValidDateText(manufactureDate) || expiryDate <= manufactureDate)) {
    return fail(400, '제조일자를 확인해 주세요. 유효기간은 제조일자보다 늦어야 합니다.')
  }
  const warehouse = state.warehouses.find((candidate) => candidate.id === body['warehouseId'])
  const location = warehouse?.locations.find((candidate) => candidate.id === body['locationId'])
  if (warehouse === undefined || location === undefined || !warehouse.active || !location.active) {
    return fail(400, '사용 중인 창고와 위치를 골라 주세요.')
  }
  const partnerId = body['partnerId']
  const partner =
    typeof partnerId === 'string' && isValidId(partnerId) ? refs.partners.find((candidate) => candidate.id === partnerId) : undefined
  if (typeof partnerId === 'string' && partnerId !== '' && (partner === undefined || !partner.active)) {
    return fail(400, '거래처를 찾을 수 없습니다.')
  }

  const same = state.stocks.find((stock) => stock.itemId === item.id && stock.lotNumber === lotNumber && stock.locationId === location.id)
  if (same !== undefined && same.expiryDate !== expiryDate) return fail(409, '같은 제조번호의 유효기간이 다릅니다.')
  const stocks =
    same === undefined
      ? [
          ...state.stocks,
          { id: `s-${state.nextId}`, itemId: item.id, lotNumber, expiryDate, warehouseId: warehouse.id, locationId: location.id, quantity },
        ]
      : state.stocks.map((stock) => (stock.id === same.id ? { ...stock, quantity: stock.quantity + quantity } : stock))
  const orderId = body['orderId']
  const applied = typeof orderId === 'string' ? applyOrderReceipt(state.orders, orderId, item.id, quantity) : undefined
  if (applied !== undefined && !applied.ok) return applied
  const orders = applied?.orders ?? state.orders
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const movement: InvMovement = {
    id: `m-${state.nextId}`,
    type: 'receive',
    itemCode: item.itemCode,
    itemName: item.name,
    lotNumber,
    quantity,
    occurredAt: `${todayText(now)} ${time}`,
    actor: '시험 사용자',
    reason: trimmed(body['reason']).slice(0, 200),
    partnerName: partner?.name ?? null,
  }
  return { ok: true, value: null, state: { ...state, nextId: state.nextId + 1, stocks, orders, movements: [...state.movements, movement] } }
}

function isCount(value: unknown, min: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= MAX_QUANTITY
}

/** 이력 한 줄을 더한 새 상태. 처리자와 일시는 서버(목)가 정한다 */
function withMovement(
  state: InvState,
  refs: InvRefs,
  stock: InvStock,
  entry: Pick<InvMovement, 'type' | 'quantity' | 'reason' | 'partnerName'>,
  now: Date,
): InvState {
  const item = refs.items.find((candidate) => candidate.id === stock.itemId)
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  const movement: InvMovement = {
    ...entry,
    id: `m-${state.nextId}`,
    itemCode: item?.itemCode ?? '',
    itemName: item?.name ?? '',
    lotNumber: stock.lotNumber,
    occurredAt: `${todayText(now)} ${time}`,
    actor: '시험 사용자',
  }
  return { ...state, nextId: state.nextId + 1, movements: [...state.movements, movement] }
}

const setQuantity = (stocks: InvStock[], id: string, quantity: number) =>
  stocks.map((stock) => (stock.id === id ? { ...stock, quantity } : stock))

/** 재고에서 빼는 요청(출고, 이동)의 공통 확인. 남은 재고보다 많이 뺄 수 없다 */
function readOutgoing(state: InvState, body: Record<string, unknown>): { stock: InvStock; quantity: number } | InvFailure {
  const stock = state.stocks.find((candidate) => candidate.id === body['stockId'])
  if (stock === undefined) return fail(404, '재고를 찾을 수 없습니다.')
  const quantity = body['quantity']
  if (!isCount(quantity, 1)) return fail(400, '수량을 확인해 주세요.')
  if (quantity > stock.quantity) return fail(409, '남은 재고보다 많이 처리할 수 없습니다.')
  return { stock, quantity }
}

export function releaseStock(state: InvState, refs: InvRefs, body: unknown, now: Date = new Date()): InvResult<null> {
  if (!isRecord(body) || body['type'] !== 'release') return fail(400, '요청 본문을 읽을 수 없습니다.')
  const outgoing = readOutgoing(state, body)
  if ('ok' in outgoing) return outgoing
  const { stock, quantity } = outgoing
  if (stock.expiryDate < todayText(now)) return fail(409, '유효기간이 지난 재고는 출고할 수 없습니다.')
  const partnerId = body['partnerId']
  const partner = refs.partners.find((candidate) => candidate.id === partnerId && candidate.active)
  if (typeof partnerId === 'string' && partnerId !== '' && partner === undefined) return fail(400, '거래처를 찾을 수 없습니다.')
  const salesOrderId = body['salesOrderId']
  const item = refs.items.find((candidate) => candidate.id === stock.itemId)
  const shipment =
    typeof salesOrderId === 'string' && item !== undefined
      ? applySalesShipment(state, salesOrderId, item, quantity, todayText(now))
      : undefined
  if (shipment !== undefined && !shipment.ok) return shipment
  const next = {
    ...state,
    stocks: setQuantity(state.stocks, stock.id, stock.quantity - quantity),
    salesOrders: shipment?.salesOrders ?? state.salesOrders,
    sales: shipment?.sales ?? state.sales,
  }
  const entry = { type: 'release' as const, quantity, reason: trimmed(body['reason']).slice(0, 200), partnerName: partner?.name ?? null }
  return { ok: true, value: null, state: withMovement(next, refs, stock, entry, now) }
}

/** 같은 제조번호를 다른 위치로 옮긴다. 도착지에 같은 재고가 있으면 더한다 */
export function transferStock(state: InvState, refs: InvRefs, body: unknown, now: Date = new Date()): InvResult<null> {
  if (!isRecord(body) || body['type'] !== 'transfer') return fail(400, '요청 본문을 읽을 수 없습니다.')
  const outgoing = readOutgoing(state, body)
  if ('ok' in outgoing) return outgoing
  const { stock, quantity } = outgoing
  const warehouse = state.warehouses.find((candidate) => candidate.id === body['warehouseId'])
  const location = warehouse?.locations.find((candidate) => candidate.id === body['locationId'])
  if (warehouse === undefined || location === undefined || !warehouse.active || !location.active) {
    return fail(400, '사용 중인 창고와 위치를 골라 주세요.')
  }
  if (location.id === stock.locationId) return fail(400, '지금과 다른 위치를 골라 주세요.')
  const target = state.stocks.find(
    (candidate) => candidate.itemId === stock.itemId && candidate.lotNumber === stock.lotNumber && candidate.locationId === location.id,
  )
  if (target !== undefined && target.expiryDate !== stock.expiryDate) return fail(409, '같은 제조번호의 유효기간이 다릅니다.')
  const reduced = setQuantity(state.stocks, stock.id, stock.quantity - quantity)
  const stocks =
    target === undefined
      ? [...reduced, { ...stock, id: `s-${state.nextId}`, warehouseId: warehouse.id, locationId: location.id, quantity }]
      : setQuantity(reduced, target.id, target.quantity + quantity)
  const entry = { type: 'transfer' as const, quantity, reason: trimmed(body['reason']).slice(0, 200), partnerName: null }
  return { ok: true, value: null, state: withMovement({ ...state, stocks }, refs, stock, entry, now) }
}

/** 실사 확정. 화면이 보던 수량과 지금 수량이 다르면 거절하고, 같으면 실제 수량으로 맞춘 뒤 차이를 이력에 남긴다 */
export function countStock(state: InvState, refs: InvRefs, body: unknown, now: Date = new Date()): InvResult<null> {
  if (!isRecord(body) || body['type'] !== 'adjust') return fail(400, '요청 본문을 읽을 수 없습니다.')
  const stock = state.stocks.find((candidate) => candidate.id === body['stockId'])
  if (stock === undefined) return fail(404, '재고를 찾을 수 없습니다.')
  const actual = body['actualQuantity']
  if (!isCount(actual, 0)) return fail(400, '실제 수량을 확인해 주세요.')
  if (body['systemQuantity'] !== stock.quantity) return fail(409, '그 사이 재고가 바뀌었습니다. 다시 확인해 주세요.')
  if (actual === stock.quantity) return fail(400, '시스템 수량과 같아 반영할 것이 없습니다.')
  const reason = trimmed(body['reason']).slice(0, 200)
  if (reason === '') return fail(400, '차이가 나는 사유를 입력해 주세요.')
  const next = { ...state, stocks: setQuantity(state.stocks, stock.id, actual) }
  const entry = { type: 'adjust' as const, quantity: actual - stock.quantity, reason, partnerName: null }
  return { ok: true, value: null, state: withMovement(next, refs, stock, entry, now) }
}

/** 안전재고 설정. null이면 해제한다 */
export function setSafetyStock(state: InvState, refs: InvRefs, itemId: string, body: unknown): InvResult<null> {
  if (!refs.items.some((item) => item.id === itemId)) return fail(404, '품목을 찾을 수 없습니다.')
  const value = isRecord(body) ? body['safetyStock'] : undefined
  if (value !== null && !isCount(value, 0)) return fail(400, '안전재고를 확인해 주세요.')
  const safety = Object.fromEntries(Object.entries(state.safety).filter(([id]) => id !== itemId))
  return { ok: true, value: null, state: { ...state, safety: value === null ? safety : { ...safety, [itemId]: value } } }
}
