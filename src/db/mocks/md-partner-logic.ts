import {
  badQuery,
  includesText,
  isValidBusinessNumber,
  keywordOf,
  newestFirst,
  paginate,
  readActiveQuery,
  readPaging,
  readSortQuery,
  sortRows,
  validationFailure,
} from './md-logic'
import { fail } from './md-types'
import type { MdFailure, MdPartner, MdResult, MdState } from './md-types'
import { text as trimmed } from './mock-values'
import { EMAIL_PATTERN, lengthOf } from '../../utils/text-rules'

const PARTNER_TEXT_LIMITS = {
  name: 50,
  representative: 30,
  businessType: 50,
  businessItem: 50,
  phone: 20,
  email: 100,
  address: 200,
  memo: 200,
} as const

/** 목록에서 정렬할 수 있는 열(화면의 정렬 가능한 열과 같다) */
const PARTNER_SORT_KEYS = ['partnerCode', 'name', 'businessNumber'] as const

const partnerSortValue = (partner: MdPartner, key: string): string =>
  key === 'partnerCode' ? partner.partnerCode : key === 'businessNumber' ? partner.businessNumber : partner.name

export type PartnerList = { items: MdPartner[]; totalCount: number }

/** 목록 요청(`q`, `type`, `active`, `sort`, `dir`, `page`, `size`). 형식이 틀리면 400으로 거절한다 */
export function listPartners(state: MdState, params: URLSearchParams): PartnerList | MdFailure {
  const paging = readPaging(params)
  const active = readActiveQuery(params)
  const type = params.get('type')
  const sort = readSortQuery(params, PARTNER_SORT_KEYS)
  if (paging === undefined || active === undefined || sort === undefined || (type !== null && type !== 'supplier' && type !== 'customer'))
    return badQuery()
  const keyword = keywordOf(params)
  const rows = newestFirst(state.partners).filter((partner) => {
    if (active !== null && partner.active !== active) return false
    if (type === 'supplier' && !partner.isSupplier) return false
    if (type === 'customer' && !partner.isCustomer) return false
    return keyword === '' || [partner.name, partner.partnerCode, partner.businessNumber].some((text) => includesText(text, keyword))
  })
  return paginate(sortRows(rows, sort, partnerSortValue), paging.page, paging.size)
}

/** 등록, 수정 본문을 검사해 거래처 값으로 바꾼다. 문제가 있으면 입력칸별 문구와 함께 400이다 */
function readPartnerBody(
  state: MdState,
  body: unknown,
  selfId: string | undefined,
): Omit<MdPartner, 'id' | 'partnerCode' | 'active'> | MdFailure {
  const source = typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : undefined
  if (source === undefined) return fail(400, '요청 본문을 읽을 수 없습니다.')
  const errors: Record<string, string> = {}
  const text = (key: keyof typeof PARTNER_TEXT_LIMITS): string => {
    const value = trimmed(source[key])
    if (lengthOf(value) > PARTNER_TEXT_LIMITS[key]) errors[key] = `${PARTNER_TEXT_LIMITS[key]}자 이하로 입력해 주세요.`
    return value
  }
  const values = {
    name: text('name'),
    representative: text('representative'),
    businessType: text('businessType'),
    businessItem: text('businessItem'),
    phone: text('phone'),
    email: text('email'),
    address: text('address'),
    memo: text('memo'),
    isSupplier: source['isSupplier'] === true,
    isCustomer: source['isCustomer'] === true,
    businessNumber: trimmed(source['businessNumber']),
  }
  if (values.name === '') errors['name'] = '상호를 입력해 주세요.'
  if (!values.isSupplier && !values.isCustomer) errors['isSupplier'] = '매입처 또는 매출처 중 하나는 선택해 주세요.'
  if (values.email !== '' && !EMAIL_PATTERN.test(values.email)) errors['email'] = '이메일 형식이 올바르지 않습니다.'
  if (values.businessNumber !== '' && !isValidBusinessNumber(values.businessNumber))
    errors['businessNumber'] = '사업자등록번호가 올바르지 않습니다.'
  const failure = validationFailure(errors)
  if (failure !== undefined) return failure
  const duplicate =
    values.businessNumber !== '' &&
    state.partners.some((partner) => partner.id !== selfId && partner.businessNumber === values.businessNumber)
  return duplicate ? fail(409, '이미 등록된 사업자등록번호입니다.', { businessNumber: '이미 등록된 사업자등록번호입니다.' }) : values
}

/** 거래처 등록. 거래처 코드는 서버가 정한다 */
export function addPartner(state: MdState, body: unknown): MdResult<MdPartner> {
  const values = readPartnerBody(state, body, undefined)
  if ('ok' in values) return values
  const partner: MdPartner = {
    ...values,
    id: `p-${state.nextPartner}`,
    partnerCode: `P-${String(state.nextPartner).padStart(4, '0')}`,
    active: true,
  }
  return { ok: true, state: { ...state, nextPartner: state.nextPartner + 1, partners: [...state.partners, partner] }, value: partner }
}

/** 거래처 수정. 폐지한 거래처는 수정할 수 없다(409) */
export function updatePartner(state: MdState, id: string, body: unknown): MdResult<MdPartner> {
  const current = state.partners.find((partner) => partner.id === id)
  if (current === undefined) return fail(404, '거래처를 찾을 수 없습니다.')
  if (!current.active) return fail(409, '폐지한 거래처는 수정할 수 없습니다.')
  const values = readPartnerBody(state, body, id)
  if ('ok' in values) return values
  const next: MdPartner = { ...current, ...values }
  return { ok: true, state: { ...state, partners: state.partners.map((partner) => (partner.id === id ? next : partner)) }, value: next }
}

/** 폐지하거나 다시 사용한다. 지우지 않는다 */
export function setPartnerActive(state: MdState, id: string, body: unknown): MdResult<MdPartner> {
  const current = state.partners.find((partner) => partner.id === id)
  if (current === undefined) return fail(404, '거래처를 찾을 수 없습니다.')
  const active = typeof body === 'object' && body !== null ? (body as Record<string, unknown>)['active'] : undefined
  if (typeof active !== 'boolean') return fail(400, 'active 값을 확인해 주세요.')
  const next: MdPartner = { ...current, active }
  return { ok: true, state: { ...state, partners: state.partners.map((partner) => (partner.id === id ? next : partner)) }, value: next }
}
