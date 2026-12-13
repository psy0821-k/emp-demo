import { SEARCH_KEY } from '../list-query/conditions'
import { useUrlConditions } from '../list-query/use-url-conditions'
import { readStatusFilter, STATUS_KEY, statusParam } from './employee-status'
import type { StatusFilter } from './employee-status'

/** 목록 조건(검색 옵션을 고른 경우): 검색어와 재직 상태를 주소에 담는다. 조건이 바뀌면 1페이지로 돌아간다 */
export function useEmployeeConditions() {
  const { params, apply } = useUrlConditions()
  return {
    status: readStatusFilter(params),
    keyword: params.get(SEARCH_KEY)?.trim() ?? '',
    setStatus: (filter: StatusFilter) => apply({ [STATUS_KEY]: statusParam(filter) }),
  }
}
