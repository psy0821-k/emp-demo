import type { QueryParams } from '../../types/api-types'
import { ITEM_TYPE_OPTIONS } from '../../types/item-field-types'
import type { ItemTextKey } from '../../locales/item-text-keys'

/** 목록의 사용 여부 선택. `all`은 사용 중과 폐지를 함께 본다 */
export const ACTIVE_FILTERS = ['active', 'inactive', 'all'] as const
export type ActiveFilter = (typeof ACTIVE_FILTERS)[number]

export const ACTIVE_KEY = 'active'

/** 목록의 유형 선택. `all`은 모든 유형을 함께 본다 */
export const TYPE_FILTERS = ['all', ...ITEM_TYPE_OPTIONS.map((option) => option.value)] as const
export type TypeFilter = string

export const TYPE_KEY = 'type'

/** 주소의 사용 여부 선택. 없거나 알 수 없는 값이면 사용 중인 품목만 본다 */
export function readActiveFilter(params: URLSearchParams): ActiveFilter {
  const value = params.get(ACTIVE_KEY)
  return value === 'inactive' || value === 'all' ? value : 'active'
}

/** 주소에 남길 값. 기본(사용 중)은 지운다 */
export function activeParam(filter: ActiveFilter): string | undefined {
  return filter === 'active' ? undefined : filter
}

/** 주소의 유형 선택. 없거나 알 수 없는 값이면 전체다 */
export function readTypeFilter(params: URLSearchParams): TypeFilter {
  const value = params.get(TYPE_KEY)
  return ITEM_TYPE_OPTIONS.some((option) => option.value === value) && value !== null ? value : 'all'
}

/** 주소에 남길 값. 기본(전체)은 지운다 */
export function typeParam(filter: TypeFilter): string | undefined {
  return filter === 'all' ? undefined : filter
}

/** 목록 요청의 `active` 쿼리. 전체는 보내지 않는다 */
export function activeQuery(filter: ActiveFilter): QueryParams {
  if (filter === 'all') return {}
  return { active: filter === 'active' ? 'true' : 'false' }
}

/** 목록 요청의 `type` 쿼리. 전체는 보내지 않는다 */
export function typeQuery(filter: TypeFilter): QueryParams {
  return filter === 'all' ? {} : { type: filter }
}

export const ACTIVE_TEXT: Record<ActiveFilter, ItemTextKey> = { active: 'activeInUse', inactive: 'activeClosed', all: 'activeAll' }
