import { matchPath } from 'react-router'
import { PERMISSION_PAGES } from '../../../configs/permission-pages'

const isHomeRoute = (route: string) => route === '/'

const matchesPath = (route: string, pathname: string) => !isHomeRoute(route) && matchPath({ path: route, end: true }, pathname) !== null

/** 경로에 맞는 권한 페이지. 홈은 권한 없이 열므로 찾지 않는다. 없으면 undefined */
export function findPermissionPage(pathname: string) {
  return PERMISSION_PAGES.find(({ route }) => matchesPath(route, pathname))
}

/** 홈을 뺀 권한 페이지. 홈은 틀이 이미 그린다 */
export const ROUTED_PAGES = PERMISSION_PAGES.filter(({ route }) => !isHomeRoute(route))

/** 메뉴에 올릴 수 있는 경로. 동적 조각(:id)과 *가 있으면 이동할 주소를 정할 수 없어 제외한다 */
export function isMenuRoute(route: string): boolean {
  return !isHomeRoute(route) && !/[:*]/.test(route)
}
