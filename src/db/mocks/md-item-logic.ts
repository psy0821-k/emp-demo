import {
  badQuery,
  includesText,
  keywordOf,
  newestFirst,
  paginate,
  readActiveQuery,
  readPaging,
  readSortQuery,
  sortRows,
  validationFailure,
} from './md-logic'
import { fail, ITEM_TYPES } from './md-types'
import type { MdFailure, MdItem, MdItemType, MdResult, MdState } from './md-types'
import { isRecord, text as trimmed } from './mock-values'
import { lengthOf } from '../../utils/text-rules'

const MAX_PRICE = 999_999_999_999

/** 화면이 쓰는 응답. 분류와 단위는 id와 함께 표시용 이름을 준다(분류는 상위 분류를 포함한 이름) */
export function toItemResponse(state: MdState, item: MdItem) {
  const names: string[] = []
  const visited = new Set<string>()
  let categoryId: string | null = item.categoryId
  while (categoryId !== null && !visited.has(categoryId)) {
    visited.add(categoryId)
    const category = state.categories.find((row) => row.id === categoryId)
    if (category === undefined) break
    names.unshift(category.name)
    categoryId = category.parentId
  }
  return { ...item, categoryName: names.join(' > '), unitName: state.units.find((unit) => unit.id === item.unitId)?.name ?? '' }
}

export type ItemListResponse = { items: ReturnType<typeof toItemResponse>[]; totalCount: number }

/** 정렬 기준 열의 값. 모르는 열은 허용 목록에서 이미 걸러진다 */
function itemSortValue(item: ReturnType<typeof toItemResponse>, key: string): string | number {
  switch (key) {
    case 'itemCode':
      return item.itemCode
    case 'categoryName':
      return item.categoryName
    case 'type':
      return item.type
    case 'buyPrice':
      return item.buyPrice
    case 'sellPrice':
      return item.sellPrice
    default:
      return item.name
  }
}

/** 목록에서 정렬할 수 있는 열(화면의 정렬 가능한 열과 같다) */
const ITEM_SORT_KEYS = ['itemCode', 'name', 'categoryName', 'type', 'buyPrice', 'sellPrice'] as const

/** 목록 요청(`q`, `type`, `active`, `sort`, `dir`, `page`, `size`). 형식이 틀리면 400으로 거절한다 */
export function listItems(state: MdState, params: URLSearchParams): ItemListResponse | MdFailure {
  const paging = readPaging(params)
  const active = readActiveQuery(params)
  const type = params.get('type')
  const sort = readSortQuery(params, ITEM_SORT_KEYS)
  if (paging === undefined || active === undefined || sort === undefined || (type !== null && !ITEM_TYPES.some((value) => value === type)))
    return badQuery()
  const keyword = keywordOf(params)
  const rows = newestFirst(state.items).filter((item) => {
    if (active !== null && item.active !== active) return false
    if (type !== null && item.type !== type) return false
    return keyword === '' || [item.name, item.itemCode, item.spec].some((text) => includesText(text, keyword))
  })
  const sorted = sortRows(
    rows.map((item) => toItemResponse(state, item)),
    sort,
    itemSortValue,
  )
  const page = paginate(sorted, paging.page, paging.size)
  return { items: page.items, totalCount: page.totalCount }
}

type ItemValues = Omit<MdItem, 'id' | 'itemCode' | 'active' | 'imageUrl'>

const isType = (value: unknown): value is MdItemType => ITEM_TYPES.some((type) => type === value)

/**
 * 등록, 수정 본문을 검사한다. 분류와 단위는 있고 사용 중이어야 한다
 * (수정할 때 지금 값 그대로면 이미 폐지됐어도 허용한다).
 */
function readItemBody(state: MdState, body: unknown, current: MdItem | undefined): ItemValues | MdFailure {
  if (!isRecord(body)) return fail(400, '요청 본문을 읽을 수 없습니다.')
  const errors: Record<string, string> = {}
  const name = trimmed(body['name'])
  if (name === '') errors['name'] = '품목명을 입력해 주세요.'
  else if (lengthOf(name) > 50) errors['name'] = '50자 이하로 입력해 주세요.'
  const spec = trimmed(body['spec'])
  if (lengthOf(spec) > 100) errors['spec'] = '100자 이하로 입력해 주세요.'
  const memo = trimmed(body['memo'])
  if (lengthOf(memo) > 200) errors['memo'] = '200자 이하로 입력해 주세요.'
  const type = body['type']
  if (!isType(type)) errors['type'] = '유형을 선택해 주세요.'
  const categoryId = trimmed(body['categoryId'])
  const category = state.categories.find((row) => row.id === categoryId)
  if (category === undefined || (!category.active && current?.categoryId !== categoryId))
    errors['categoryId'] = '사용할 수 있는 분류를 선택해 주세요.'
  const unitId = trimmed(body['unitId'])
  const unit = state.units.find((row) => row.id === unitId)
  if (unit === undefined || (!unit.active && current?.unitId !== unitId)) errors['unitId'] = '사용할 수 있는 단위를 선택해 주세요.'
  const price = (key: 'buyPrice' | 'sellPrice'): number => {
    const value = body[key]
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > MAX_PRICE) {
      errors[key] = '0 이상의 정수로 입력해 주세요.'
      return 0
    }
    return value
  }
  const buyPrice = price('buyPrice')
  const sellPrice = price('sellPrice')
  const failure = validationFailure(errors)
  if (failure !== undefined) return failure
  if (!isType(type)) return fail(400, '유형을 선택해 주세요.')
  return { name, categoryId, type, spec, unitId, buyPrice, sellPrice, stockManaged: body['stockManaged'] === true, memo }
}

/** 품목 등록. 품목 코드는 서버가 정한다 */
export function addItem(state: MdState, body: unknown): MdResult<ReturnType<typeof toItemResponse>> {
  const values = readItemBody(state, body, undefined)
  if ('ok' in values) return values
  const item: MdItem = {
    ...values,
    id: `i-${state.nextItem}`,
    itemCode: `I-${String(state.nextItem).padStart(4, '0')}`,
    active: true,
    imageUrl: null,
  }
  const next = { ...state, nextItem: state.nextItem + 1, items: [...state.items, item] }
  return { ok: true, state: next, value: toItemResponse(next, item) }
}

/** 품목 수정. 폐지한 품목은 수정할 수 없다(409) */
export function updateItem(state: MdState, id: string, body: unknown): MdResult<ReturnType<typeof toItemResponse>> {
  const current = state.items.find((item) => item.id === id)
  if (current === undefined) return fail(404, '품목을 찾을 수 없습니다.')
  if (!current.active) return fail(409, '폐지한 품목은 수정할 수 없습니다.')
  const values = readItemBody(state, body, current)
  if ('ok' in values) return values
  const item: MdItem = { ...current, ...values }
  const next = { ...state, items: state.items.map((row) => (row.id === id ? item : row)) }
  return { ok: true, state: next, value: toItemResponse(next, item) }
}

/** 폐지하거나 다시 사용한다. 지우지 않는다 */
export function setItemActive(state: MdState, id: string, body: unknown): MdResult<ReturnType<typeof toItemResponse>> {
  const current = state.items.find((item) => item.id === id)
  if (current === undefined) return fail(404, '품목을 찾을 수 없습니다.')
  const active = isRecord(body) ? body['active'] : undefined
  if (typeof active !== 'boolean') return fail(400, 'active 값을 확인해 주세요.')
  const item: MdItem = { ...current, active }
  const next = { ...state, items: state.items.map((row) => (row.id === id ? item : row)) }
  return { ok: true, state: next, value: toItemResponse(next, item) }
}
