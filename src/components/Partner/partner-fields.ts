export type PartnerFieldKind = 'text' | 'email' | 'checkbox' | 'businessNumber'

export interface PartnerField {
  /** 서버 요청과 응답에서 쓰는 이름 */
  key: string
  label: string
  kind: PartnerFieldKind
  required: boolean
  /** 목록 표에 열로 보일지. 목록의 첫 열은 상세로 가는 링크가 된다 */
  inList: boolean
  /** 글자 수 한계(text, email). 없으면 100자 */
  maxLength?: number | undefined
  /** 목록에서 이 열로 정렬할 수 있게 하려면 서버가 정렬 기준으로 아는 이름을 쓴다. 없으면 정렬하지 않는다 */
  sortKey?: string | undefined
}

/**
 * 거래처 항목 정의. 폼, 표 열, 검증은 이 목록에서 만든다. 항목을 더하려면 한 줄을 추가한다.
 * 거래처 코드(`partnerCode`)와 사용 여부(`active`)는 서버가 정하므로 여기에 두지 않는다.
 * 매입처(`isSupplier`), 매출처(`isCustomer`)는 둘 다 체크할 수 있고 하나는 반드시 체크한다.
 * 사업자등록번호(`businessNumber`)는 선택이며(해외 거래처), 입력하면 검증 숫자까지 확인하고 숫자 10자리로 보낸다.
 * 서버는 여기의 `key`를 요청으로 받고 응답으로 돌려주어야 한다.
 */
export const PARTNER_FIELDS: readonly PartnerField[] = [
  { key: 'name', label: '상호', kind: 'text', required: true, inList: true, maxLength: 50, sortKey: 'name' },
  { key: 'isSupplier', label: '매입처', kind: 'checkbox', required: false, inList: true },
  { key: 'isCustomer', label: '매출처', kind: 'checkbox', required: false, inList: true },
  { key: 'businessNumber', label: '사업자등록번호', kind: 'businessNumber', required: false, inList: true, sortKey: 'businessNumber' },
  { key: 'representative', label: '대표자', kind: 'text', required: false, inList: false, maxLength: 30 },
  { key: 'businessType', label: '업태', kind: 'text', required: false, inList: false, maxLength: 50 },
  { key: 'businessItem', label: '종목', kind: 'text', required: false, inList: false, maxLength: 50 },
  { key: 'phone', label: '전화번호', kind: 'text', required: false, inList: false, maxLength: 20 },
  { key: 'email', label: '이메일', kind: 'email', required: false, inList: false, maxLength: 100 },
  { key: 'address', label: '주소', kind: 'text', required: false, inList: false, maxLength: 200 },
  { key: 'memo', label: '비고', kind: 'text', required: false, inList: false, maxLength: 200 },
]

/** 거래처 코드 열의 정렬 기준 이름(코드는 항목 정의에 없다) */
export const PARTNER_CODE_SORT_KEY = 'partnerCode'

/** 유형 체크 두 개의 항목 이름. 하나는 반드시 체크해야 한다 */
export const SUPPLIER_KEY = 'isSupplier'
export const CUSTOMER_KEY = 'isCustomer'
