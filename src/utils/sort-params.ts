import { DIR_KEY, SORT_KEY } from '../configs/search-param-keys'
// @security: 주소의 정렬 값은 허용한 열 이름만 받는다
export type SortDirection = 'asc' | 'desc'

export interface SortState {
  /** 서버가 정렬 기준으로 아는 열 이름 */
  sort: string
  dir: SortDirection
}

/**
 * 주소에서 정렬 상태를 읽는다. 허용하지 않은 열이나 알 수 없는 방향이면 정렬 없음(서버의 기본 순서)이다.
 * 방향이 없으면 오름차순이다.
 */
export function readSort(params: URLSearchParams, allowedKeys: readonly string[]): SortState | undefined {
  const sort = params.get(SORT_KEY)
  const dir = params.get(DIR_KEY) ?? 'asc'
  if (sort === null || !allowedKeys.includes(sort)) return undefined
  return dir === 'asc' || dir === 'desc' ? { sort, dir } : undefined
}

/** 열 제목을 누를 때의 다음 상태: 오름차순, 내림차순, 해제 순서로 돈다 */
export function nextSort(current: SortState | undefined, key: string): SortState | undefined {
  if (current?.sort !== key) return { sort: key, dir: 'asc' }
  return current.dir === 'asc' ? { sort: key, dir: 'desc' } : undefined
}

/** 목록 요청에 합칠 값. 정렬이 없으면 빈 객체다 */
export function toSortQuery(sort: SortState | undefined): Record<string, string> {
  return sort === undefined ? {} : { [SORT_KEY]: sort.sort, [DIR_KEY]: sort.dir }
}

/** 열 제목 칸의 aria-sort 값 */
export function toAriaSort(sort: SortState | undefined, key: string): 'ascending' | 'descending' | 'none' {
  if (sort?.sort !== key) return 'none'
  return sort.dir === 'asc' ? 'ascending' : 'descending'
}
