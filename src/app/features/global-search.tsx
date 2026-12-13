import { SEARCH_ROUTE } from '../../global-search/global-search-config'
import { SearchBox } from '../../global-search/search-box'
import type { AppFeature } from '../app-feature'
import { GlobalSearchProvider, GlobalSearchRoute } from './global-search-views'

/** 통합검색. 검색창은 헤더에 놓이고, 결과 화면은 로그인한 모두에게 열되 결과는 권한으로 거른다 */
export const globalSearchFeature: AppFeature = {
  name: '통합검색',
  Provider: GlobalSearchProvider,
  HeaderActions: SearchBox,
  routes: [{ path: SEARCH_ROUTE, element: <GlobalSearchRoute /> }],
  openPaths: [SEARCH_ROUTE],
}
