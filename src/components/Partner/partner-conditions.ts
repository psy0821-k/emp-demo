import { useUrlConditions } from '../../hooks/useUrlConditions'
import { ACTIVE_KEY, activeParam, readActiveFilter, readTypeFilter, TYPE_KEY, typeParam } from './partner-status'
import type { ActiveFilter, TypeFilter } from './partner-status'

import { SEARCH_KEY } from '../../configs/search-param-keys'
/** 목록 조건(검색 옵션을 고른 경우): 검색어, 유형, 사용 여부를 주소에 담는다. 조건이 바뀌면 1페이지로 돌아간다 */
export function usePartnerConditions() {
  const { params, apply } = useUrlConditions()
  return {
    active: readActiveFilter(params),
    type: readTypeFilter(params),
    keyword: params.get(SEARCH_KEY)?.trim() ?? '',
    setActive: (filter: ActiveFilter) => apply({ [ACTIVE_KEY]: activeParam(filter) }),
    setType: (filter: TypeFilter) => apply({ [TYPE_KEY]: typeParam(filter) }),
  }
}
