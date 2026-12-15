import type { QueryParams } from '../../types/api-types'
import type { EmployeeTextKey } from '../../locales/employee-text-keys'
import type { EmployeeStatus } from '../../types/employee-types'

/** 목록의 재직 상태 선택. `all`은 재직과 퇴사를 함께 본다 */
export const STATUS_FILTERS = ['active', 'left', 'all'] as const
export type StatusFilter = (typeof STATUS_FILTERS)[number]

export const STATUS_KEY = 'status'

/** 주소의 재직 상태 선택. 없거나 알 수 없는 값이면 재직자만 본다 */
export function readStatusFilter(params: URLSearchParams): StatusFilter {
  const value = params.get(STATUS_KEY)
  return value === 'left' || value === 'all' ? value : 'active'
}

/** 주소에 남길 값. 기본(재직)은 지운다 */
export function statusParam(filter: StatusFilter): string | undefined {
  return filter === 'active' ? undefined : filter
}

/** 직원의 재직 상태를 보여 줄 문구 키 */
export function statusTextKey(status: EmployeeStatus): EmployeeTextKey {
  return status === 'active' ? 'statusActive' : 'statusLeft'
}

/** 목록 요청의 `status` 쿼리. 전체는 보내지 않는다 */
export function statusQuery(filter: StatusFilter): QueryParams {
  return filter === 'all' ? {} : { status: filter }
}
