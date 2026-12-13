import type { QueryParams } from '../api/types'
import { MATCH_KEY, SEARCH_KEY } from '../list-query/conditions'
import type { ConditionChanges } from '../list-query/conditions'
import { MATCH_MODES } from './match-modes'
import type { MatchMode, MatchModes, SearchCondition } from './search-types'

/** URL의 일치 조건. 사용할 수 없는 값이면 기본값을 쓴다 */
function readMatch(params: URLSearchParams, modes: MatchModes): MatchMode {
  return modes.find((mode) => mode === params.get(MATCH_KEY)) ?? modes[0]
}

export function readSearchCondition(
  params: URLSearchParams,
  modes: MatchModes = MATCH_MODES,
): SearchCondition {
  return { keyword: params.get(SEARCH_KEY)?.trim() ?? '', match: readMatch(params, modes) }
}

/** 목록 요청에 넣을 검색 쿼리. 검색어가 없으면 아무것도 보내지 않는다 */
export function readSearchQuery(
  params: URLSearchParams,
  modes: MatchModes = MATCH_MODES,
): QueryParams {
  const { keyword, match } = readSearchCondition(params, modes)
  return keyword === '' ? {} : { q: keyword, match }
}

/** URL에 반영할 변경. 일치 조건은 검색어가 있고 기본값이 아닐 때만 남긴다 */
export function toSearchChanges(
  { keyword, match }: SearchCondition,
  modes: MatchModes = MATCH_MODES,
): ConditionChanges {
  const trimmed = keyword.trim()
  const isKept = trimmed !== '' && match !== modes[0]
  return {
    [SEARCH_KEY]: trimmed === '' ? undefined : trimmed,
    [MATCH_KEY]: isKept ? match : undefined,
  }
}
