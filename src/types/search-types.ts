/** 일치 조건. contains는 값 어디에든 검색어가 있을 때, exact는 값이 같을 때다 */
export type MatchMode = 'contains' | 'exact'

/** 사용할 수 있는 일치 조건. 첫 값이 기본값이다 */
export type MatchModes = readonly [MatchMode, ...MatchMode[]]

export interface SearchCondition {
  keyword: string
  match: MatchMode
}
