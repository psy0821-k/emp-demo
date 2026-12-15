/** 목록 화면이 URL 검색 문자열(?q=...&page=2)에 쓰는 이름. 한곳에서 정해 두고 모두 이 값을 쓴다 */

/** 검색 */
export const SEARCH_KEY = 'q'
export const MATCH_KEY = 'match'

/** 페이지 */
export const PAGE_KEY = 'page'
export const SIZE_KEY = 'size'

/** 정렬 */
export const SORT_KEY = 'sort'
export const DIR_KEY = 'dir'

/** 검색과 목록이 쓰는 이름. 필터 키로는 쓸 수 없다 */
export const RESERVED_KEYS: readonly string[] = [SEARCH_KEY, MATCH_KEY, PAGE_KEY, SIZE_KEY]
