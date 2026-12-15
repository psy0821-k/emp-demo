import { EXPIRY_WARNING_DAYS, MAX_QUANTITY } from '../../configs/inventory-config'
import type {
  CountValues,
  OrderValues,
  PurchaseOrder,
  ReceiveValues,
  ReleaseValues,
  SalesOrder,
  SalesOrderValues,
  Stock,
  TransferValues,
} from '../../types/inventory-types'
import { isSafeId } from '../../api/safe-id'

export type ExpiryStatus = 'expired' | 'soon' | 'ok' | 'unknown'

const LOT_PATTERN = /^[A-Za-z0-9._-]{1,30}$/
const DAY_MS = 86_400_000

/** `YYYY-MM-DD`를 UTC 자정의 시각으로 읽는다. 없는 날짜(2월 30일 등)나 다른 형식이면 undefined */
export function parseDate(value: string): number | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
  const time = Date.parse(`${value}T00:00:00Z`)
  if (Number.isNaN(time)) return undefined
  return new Date(time).toISOString().slice(0, 10) === value ? time : undefined
}

/** 오늘을 `YYYY-MM-DD`로(로컬 날짜 기준) */
export function todayText(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** 유효기간까지 남은 일수. 오늘이 유효기간이면 0, 지났으면 음수. 날짜를 읽을 수 없으면 undefined */
export function daysUntil(expiryDate: string, today: string): number | undefined {
  const expiry = parseDate(expiryDate)
  const base = parseDate(today)
  if (expiry === undefined || base === undefined) return undefined
  return Math.round((expiry - base) / DAY_MS)
}

/** 유효기간 상태. 읽을 수 없는 날짜는 안전한 쪽으로 보지 않고 unknown으로 따로 보여준다 */
export function expiryStatus(expiryDate: string, today: string, warningDays: number = EXPIRY_WARNING_DAYS): ExpiryStatus {
  const days = daysUntil(expiryDate, today)
  if (days === undefined) return 'unknown'
  if (days < 0) return 'expired'
  return days <= warningDays ? 'soon' : 'ok'
}

/** 안전재고 미달 여부. 안전재고가 없으면 미달이 아니다. 품목 전체 재고로 비교한다 */
export function isBelowSafety(stock: Pick<Stock, 'itemQuantity' | 'safetyStock'>): boolean {
  return stock.safetyStock !== null && stock.itemQuantity < stock.safetyStock
}

export type ReceiveErrorKey =
  'errItem' | 'errLot' | 'errQuantity' | 'errExpiry' | 'errExpiryOrder' | 'errManufacture' | 'errWarehouse' | 'errPartner'

/** 수량 글자를 1 이상 한도 이하의 정수로 읽는다. 아니면 undefined */
export function parseQuantity(value: string): number | undefined {
  if (!/^\d{1,7}$/.test(value.trim())) return undefined
  const quantity = Number(value)
  return quantity >= 1 && quantity <= MAX_QUANTITY ? quantity : undefined
}

/** 입고 등록 입력 검사. 입력 편의일 뿐이며 서버가 최종으로 검증한다. 문제가 없으면 undefined */
export function findReceiveError(values: ReceiveValues): ReceiveErrorKey | undefined {
  if (!isSafeId(values.itemId)) return 'errItem'
  if (!LOT_PATTERN.test(values.lotNumber)) return 'errLot'
  if (parseQuantity(values.quantity) === undefined) return 'errQuantity'
  const expiry = parseDate(values.expiryDate)
  if (expiry === undefined) return 'errExpiry'
  if (values.manufactureDate !== '') {
    const manufacture = parseDate(values.manufactureDate)
    if (manufacture === undefined) return 'errManufacture'
    if (expiry <= manufacture) return 'errExpiryOrder'
  }
  if (!isSafeId(values.warehouseId) || !isSafeId(values.locationId)) return 'errWarehouse'
  if (values.partnerId !== '' && !isSafeId(values.partnerId)) return 'errPartner'
  return undefined
}

/** 입고 요청 본문. 검사를 통과한 값만 넘긴다(수량은 숫자로) */
export function toReceiveBody(values: ReceiveValues) {
  return {
    type: 'receive' as const,
    itemId: values.itemId,
    lotNumber: values.lotNumber,
    manufactureDate: values.manufactureDate === '' ? null : values.manufactureDate,
    expiryDate: values.expiryDate,
    quantity: Number(values.quantity),
    warehouseId: values.warehouseId,
    locationId: values.locationId,
    partnerId: values.partnerId === '' ? null : values.partnerId,
    reason: values.reason.trim(),
    ...(values.orderId === undefined ? {} : { orderId: values.orderId }),
  }
}

export type StockActionErrorKey =
  | 'errStock'
  | 'errExpired'
  | 'errQuantity'
  | 'errOverStock'
  | 'errWarehouse'
  | 'errSameLocation'
  | 'errPartner'
  | 'errActual'
  | 'errNoDifference'
  | 'errCountReason'

/** 재고에서 빼는 수량(출고, 이동)의 공통 검사 */
function findOutgoingError(stock: Stock | undefined, quantityText: string): StockActionErrorKey | undefined {
  if (stock === undefined) return 'errStock'
  const quantity = parseQuantity(quantityText)
  if (quantity === undefined) return 'errQuantity'
  return quantity > stock.quantity ? 'errOverStock' : undefined
}

/** 출고 입력 검사. 유효기간이 지난 재고는 내보낼 수 없다. 화면이 아는 재고로 하는 편의 검사이며 서버가 다시 확인한다 */
export function findReleaseError(values: ReleaseValues, stock: Stock | undefined, today: string): StockActionErrorKey | undefined {
  if (stock !== undefined && expiryStatus(stock.expiryDate, today) === 'expired') return 'errExpired'
  const error = findOutgoingError(stock, values.quantity)
  if (error !== undefined) return error
  return values.partnerId !== '' && !isSafeId(values.partnerId) ? 'errPartner' : undefined
}

export function findTransferError(
  values: TransferValues,
  stock: Stock | undefined,
  destinationName: string | undefined,
): StockActionErrorKey | undefined {
  const error = findOutgoingError(stock, values.quantity)
  if (error !== undefined) return error
  if (!isSafeId(values.warehouseId) || !isSafeId(values.locationId)) return 'errWarehouse'
  const same = stock?.warehouseId === values.warehouseId && stock.locationName === destinationName
  return same ? 'errSameLocation' : undefined
}

/** 실제 수량 글자를 0 이상 한도 이하의 정수로 읽는다. 아니면 undefined */
export function parseActualQuantity(value: string): number | undefined {
  return value.trim() === '0' ? 0 : parseQuantity(value)
}

/** 실사 차이(실제 − 시스템). 실제 수량을 읽을 수 없으면 undefined */
export function countDifference(actualText: string, systemQuantity: number): number | undefined {
  const actual = parseActualQuantity(actualText)
  return actual === undefined ? undefined : actual - systemQuantity
}

/** 실사 입력 검사. 차이가 있어야 하고 사유를 꼭 받는다 */
export function findCountError(values: CountValues, stock: Stock | undefined): StockActionErrorKey | undefined {
  if (stock === undefined) return 'errStock'
  const difference = countDifference(values.actualQuantity, stock.quantity)
  if (difference === undefined) return 'errActual'
  if (difference === 0) return 'errNoDifference'
  return values.reason.trim() === '' ? 'errCountReason' : undefined
}

/** 안전재고 입력. 빈 글자는 설정 해제(null), 그 밖에는 0 이상의 정수. 읽을 수 없으면 undefined */
export function parseSafetyStock(value: string): number | null | undefined {
  return value.trim() === '' ? null : parseActualQuantity(value)
}

/** 먼저 만료되는 재고. 수량이 남아 있고 아직 만료되지 않은 것 가운데 유효기간이 가장 빠른 줄 */
export function findFirstExpiring(stocks: readonly Stock[], today: string): Stock | undefined {
  return stocks
    .filter((stock) => stock.quantity > 0 && expiryStatus(stock.expiryDate, today) !== 'expired')
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))[0]
}

/** 아직 받지 못한 수량 */
export function remainingQuantity(order: Pick<PurchaseOrder, 'quantity' | 'receivedQuantity'>): number {
  return Math.max(order.quantity - order.receivedQuantity, 0)
}

export function findOrderError(values: OrderValues): 'errSupplier' | 'errItem' | 'errQuantity' | undefined {
  if (values.supplierName.trim() === '') return 'errSupplier'
  if (!isSafeId(values.itemId)) return 'errItem'
  return parseQuantity(values.quantity) === undefined ? 'errQuantity' : undefined
}

/** 아직 보내지 못한 수량 */
export function unshippedQuantity(order: Pick<SalesOrder, 'quantity' | 'shippedQuantity'>): number {
  return Math.max(order.quantity - order.shippedQuantity, 0)
}

/** 수주 입력 검사. 단가는 0 이상의 정수(12자리 이하) */
export function findSalesOrderError(values: SalesOrderValues): 'errCustomer' | 'errItem' | 'errQuantity' | 'errPrice' | undefined {
  if (values.customerName.trim() === '') return 'errCustomer'
  if (!isSafeId(values.itemId)) return 'errItem'
  if (parseQuantity(values.quantity) === undefined) return 'errQuantity'
  return /^\d{1,12}$/.test(values.unitPrice) ? undefined : 'errPrice'
}
