export const SEARCH_KEY = 'q'
export const MATCH_KEY = 'match'
export const PAGE_KEY = 'page'

/** 검색과 목록이 쓰는 이름. 필터 키로는 쓸 수 없다 */
export const RESERVED_KEYS: readonly string[] = [SEARCH_KEY, MATCH_KEY, PAGE_KEY, 'size']

/** 바꿀 조건. undefined, 빈 문자열, 빈 배열은 URL에서 지운다 */
export type ConditionChanges = Record<string, string | readonly string[] | undefined>

/** 바꿀 조건, 또는 지금 조건을 보고 바꿀 조건을 정하는 함수 */
export type ConditionUpdate = ConditionChanges | ((current: URLSearchParams) => ConditionChanges)

function isSameValues(left: readonly string[], right: readonly string[]): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index])
}

/**
 * 조건을 바꾼 새 쿼리를 만든다. 조건이 바뀌면 1페이지로 돌아가도록 page를 지운다.
 * 바뀐 것이 없으면 undefined를 돌려주어 이동하지 않게 한다.
 */
export function changeConditions(
  current: URLSearchParams,
  update: ConditionUpdate,
): URLSearchParams | undefined {
  const changes = typeof update === 'function' ? update(current) : update
  const next = new URLSearchParams(current)
  let isChanged = false
  for (const [key, value] of Object.entries(changes)) {
    const values = [value ?? []].flat().filter((item) => item !== '')
    if (isSameValues(next.getAll(key), values)) continue
    isChanged = true
    next.delete(key)
    for (const item of values) next.append(key, item)
  }
  if (!isChanged) return undefined
  next.delete(PAGE_KEY)
  return next
}

/** 검색어, 일치 조건, 지정한 필터 키를 모두 지우는 변경 */
export function clearConditions(filterKeys: readonly string[]): ConditionChanges {
  return Object.fromEntries(
    [SEARCH_KEY, MATCH_KEY, ...filterKeys].map((key) => [key, undefined]),
  )
}
