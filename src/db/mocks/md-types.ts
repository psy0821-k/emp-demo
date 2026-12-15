/** 기준 정보(거래처, 품목) 목 데이터의 저장 형식 버전. 모양을 바꾸면 올려서 옛 저장 데이터를 버린다 */
export const MD_STATE_VERSION = 3

export interface MdPartner {
  id: string
  partnerCode: string
  active: boolean
  name: string
  isSupplier: boolean
  isCustomer: boolean
  /** 숫자 10자리. 해외 거래처 등은 빈 글자 */
  businessNumber: string
  representative: string
  businessType: string
  businessItem: string
  phone: string
  email: string
  address: string
  memo: string
}

export interface MdContact {
  id: string
  partnerId: string
  name: string
  department: string
  position: string
  phone: string
  email: string
  isPrimary: boolean
}

/** 분류. 배열 순서가 같은 부모 안의 화면 순서다 */
export interface MdCategory {
  id: string
  parentId: string | null
  name: string
  active: boolean
}

export interface MdUnit {
  id: string
  name: string
  active: boolean
}

export const ITEM_TYPES = ['goods', 'product', 'material', 'supply'] as const
export type MdItemType = (typeof ITEM_TYPES)[number]

export interface MdItem {
  id: string
  itemCode: string
  active: boolean
  name: string
  categoryId: string
  type: MdItemType
  spec: string
  unitId: string
  buyPrice: number
  sellPrice: number
  stockManaged: boolean
  memo: string
  /** 올린 이미지(`data:` 주소). 없으면 null */
  imageUrl: string | null
}

export const PRICE_KINDS = ['purchase', 'sales'] as const
export type MdPriceKind = (typeof PRICE_KINDS)[number]

export interface MdPrice {
  itemId: string
  partnerId: string
  kind: MdPriceKind
  price: number
  /** 적용 시작일(YYYY-MM-DD) */
  startDate: string
}

export type MdHistoryTarget = 'partner' | 'item'

/** 이력에 남는 값. 서버가 보이는 형태(분류 이름, 단위 이름)로 담는다. 없으면 null */
export type MdHistoryValue = string | number | boolean | null

export interface MdHistoryChange {
  field: string
  before: MdHistoryValue
  after: MdHistoryValue
}

/** 변경 이력 한 건. 서버가 남기며 수정, 삭제하지 않는다 */
export interface MdHistory {
  id: string
  targetType: MdHistoryTarget
  targetId: string
  /** 시각(ISO 8601) */
  at: string
  actor: string
  action: string
  changes: MdHistoryChange[]
}

/** 목 저장소의 전체 상태. 목록은 배열 순서대로 쌓이며 화면은 최근 등록순으로 보인다 */
export interface MdState {
  version: typeof MD_STATE_VERSION
  nextPartner: number
  nextContact: number
  nextItem: number
  nextCategory: number
  nextUnit: number
  nextHistory: number
  partners: MdPartner[]
  contacts: MdContact[]
  categories: MdCategory[]
  units: MdUnit[]
  items: MdItem[]
  prices: MdPrice[]
  history: MdHistory[]
}

/** 요청을 처리한 결과. 실패하면 서버가 돌려줄 상태 코드와 문구를 담는다 */
export type MdFailure = {
  ok: false
  status: 400 | 404 | 409 | 413
  message: string
  fieldErrors?: Record<string, string>
  /** 일괄 등록이 거절된 행(row는 보낸 행의 순번, 1부터) */
  rowErrors?: { row: number; message: string }[]
}
export type MdResult<T> = { ok: true; state: MdState; value: T } | MdFailure

export const fail = (status: MdFailure['status'], message: string, fieldErrors?: Record<string, string>): MdFailure =>
  fieldErrors === undefined ? { ok: false, status, message } : { ok: false, status, message, fieldErrors }
