export type ItemFieldKind = 'text' | 'select' | 'checkbox' | 'money'

export interface ItemFieldOption {
  value: string
  label: string
}

export interface ItemField {
  /** 서버 요청과 응답에서 쓰는 이름 */
  key: string
  label: string
  kind: ItemFieldKind
  required: boolean
  /** 목록 표에 열로 보일지. 목록의 첫 열은 상세로 가는 링크가 된다 */
  inList: boolean
  /** 글자 수 한계(text). 없으면 100자 */
  maxLength?: number | undefined
  /** select의 고정 선택지. 정하지 않고 `source`를 쓰면 서버에서 불러온다 */
  options?: readonly ItemFieldOption[] | undefined
  /** select의 선택지를 서버에서 가져온다. 'categories'는 `GET /item-categories`, 'units'는 `GET /units`이며 값은 id다 */
  source?: 'categories' | 'units' | undefined
  /** 표와 상세에 보일 값이 `key`와 다른 응답 항목일 때(예: 분류 id 대신 이름) */
  displayKey?: string | undefined
  /** 목록에서 이 열로 정렬할 수 있게 하려면 서버가 정렬 기준으로 아는 이름을 쓴다. 없으면 정렬하지 않는다 */
  sortKey?: string | undefined
}

/** 품목 코드 열의 정렬 기준 이름(코드는 항목 정의에 없다) */
export const ITEM_CODE_SORT_KEY = 'itemCode'

/** 품목 유형. 값은 서버와 주고받는 글자다 */
export const ITEM_TYPE_OPTIONS: readonly ItemFieldOption[] = [
  { value: 'goods', label: '상품' },
  { value: 'product', label: '제품' },
  { value: 'material', label: '원자재' },
  { value: 'supply', label: '소모품' },
]

/**
 * 품목 항목 정의. 폼, 표 열, 검증은 이 목록에서 만든다. 항목을 더하려면 한 줄을 추가한다.
 * 품목 코드(`itemCode`)와 사용 여부(`active`)는 서버가 정하므로 여기에 두지 않는다.
 * 단가는 0 이상의 정수(원 단위)이며 소수 단가가 필요하면 `money` 검증(`item-schema.ts`)의 자릿수를 바꾼다.
 * 재고 관리 여부(`stockManaged`)는 재고 모듈이 수량을 셀지 정하는 값이다(서비스, 수수료 같은 품목은 체크하지 않는다).
 * 서버는 여기의 `key`를 요청으로 받고 응답으로 돌려주어야 한다.
 */
export const ITEM_FIELDS: readonly ItemField[] = [
  { key: 'name', label: '품목명', kind: 'text', required: true, inList: true, maxLength: 50, sortKey: 'name' },
  {
    key: 'categoryId',
    label: '분류',
    kind: 'select',
    required: true,
    inList: true,
    source: 'categories',
    displayKey: 'categoryName',
    sortKey: 'categoryName',
  },
  { key: 'type', label: '유형', kind: 'select', required: true, inList: true, options: ITEM_TYPE_OPTIONS, sortKey: 'type' },
  { key: 'spec', label: '규격', kind: 'text', required: false, inList: false, maxLength: 100 },
  { key: 'unitId', label: '단위', kind: 'select', required: true, inList: true, source: 'units', displayKey: 'unitName' },
  { key: 'buyPrice', label: '매입 단가', kind: 'money', required: true, inList: true, sortKey: 'buyPrice' },
  { key: 'sellPrice', label: '판매 단가', kind: 'money', required: true, inList: true, sortKey: 'sellPrice' },
  { key: 'stockManaged', label: '재고 관리', kind: 'checkbox', required: false, inList: true },
  { key: 'memo', label: '비고', kind: 'text', required: false, inList: false, maxLength: 200 },
]
