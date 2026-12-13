import type { HttpClient } from '../api/types'

/** 서버 경로의 기본 앞부분. 서버가 다르면 한 곳에서 바꾼다 */
export const INVENTORY_PATHS = {
  warehouses: '/warehouses',
  stocks: '/stocks',
  movements: '/stock-movements',
  safetyStocks: '/safety-stocks',
  orders: '/purchase-orders',
  reorders: '/reorder-suggestions',
  salesOrders: '/sales-orders',
  sales: '/sales',
  items: '/items',
} as const

/** 유효기간 임박으로 보는 남은 일수. 이 값 이하(만료 전)이면 임박이다 */
export const EXPIRY_WARNING_DAYS = 90

/** 한 번에 입고할 수 있는 최대 수량. 오입력을 막는 편의 한도이며 서버가 최종 판단한다 */
export const MAX_QUANTITY = 1_000_000

export interface InventoryConnection {
  client: HttpClient
  paths?: Partial<Record<keyof typeof INVENTORY_PATHS, string>> | undefined
}

/** 라우터에 등록할 화면 주소. 앱의 주소 체계에 맞게 한 곳에서 바꾼다 */
export const INVENTORY_ROUTES = {
  warehouses: '/inventory/warehouses',
  stocks: '/inventory/stocks',
  receive: '/inventory/receive',
  release: '/inventory/release',
  transfer: '/inventory/transfer',
  count: '/inventory/count',
  safety: '/inventory/safety',
  orders: '/inventory/orders',
  reorder: '/inventory/reorder',
  salesOrders: '/inventory/sales-orders',
  sales: '/inventory/sales',
  movements: '/inventory/movements',
} as const

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

/** 경로에 넣어도 되는 id 형식인지 확인한다 */
export function isSafeId(id: string): boolean {
  return ID_PATTERN.test(id)
}

/** 서버 경로. id를 주면 형식을 확인해 인코딩하고, 허용 형식이 아니면 요청을 만들지 않고 오류를 던진다 */
export function inventoryPath(
  connection: Pick<InventoryConnection, 'paths'>,
  name: keyof typeof INVENTORY_PATHS,
  id?: string,
  tail?: string,
): string {
  const root = (connection.paths?.[name] ?? INVENTORY_PATHS[name]).replace(/\/+$/, '')
  if (id === undefined) return root
  if (!ID_PATTERN.test(id)) throw new Error('id 형식이 올바르지 않습니다.')
  return [root, encodeURIComponent(id), tail].filter((part) => part !== undefined).join('/')
}
