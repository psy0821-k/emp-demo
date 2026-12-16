import { PASSWORD_ROUTE } from './auth-config'
import { SEARCH_ROUTE } from './global-search-config'

/** 권한 확인 없이 로그인한 모두에게 여는 경로. 홈과 없는 화면은 따로 열린다 */
export const OPEN_PATHS: readonly string[] = [SEARCH_ROUTE, PASSWORD_ROUTE]
