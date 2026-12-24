import type { AppFeature } from '../feature-types'
import { PermissionProvider } from '../../auth/permission-provider'
import { PermissionPlaceholderPage } from './placeholder-page'
import { PermissionRouteGuard } from './route-guard'
import { APP_FEATURES } from '..'
import { ROUTED_PAGES, isMenuRoute } from '../../utils/permission-routes'
import { usePermissionMenu } from '../../hooks/usePermission'

/** 권한 기능의 이름. 자기 자신이 등록한 경로는 "다른 기능의 경로"에서 뺀다 */
const PERMISSION_FEATURE_NAME = '권한'

const others = () => APP_FEATURES.filter((feature) => feature.name !== PERMISSION_FEATURE_NAME)

/** 다른 기능이 실제 화면으로 가진 경로. 같은 경로의 자리 표시 화면은 만들지 않는다 */
const routePathsOfOtherFeatures = (): Set<string> =>
  new Set(others().flatMap((feature) => (feature.routes ?? []).map((route) => route.path)))

/** 다른 기능이 이미 메뉴에 올린 경로. 같은 경로를 두 번 올리지 않는다 */
const menuPathsOfOtherFeatures = (): Set<string> => new Set(others().flatMap((feature) => (feature.menu ?? []).map((item) => item.path)))

export const permissionFeature: AppFeature = {
  name: '권한',
  Provider: PermissionProvider,
  RouteGuard: PermissionRouteGuard,
  useMenuFilter: usePermissionMenu,
  // 권한 페이지마다 자리 표시 화면을 둔다. 다른 기능이 같은 경로의 실제 화면을 가지면 그쪽이 이긴다.
  // 다른 기능은 이 파일을 읽은 뒤에 등록되므로 값은 앱이 읽을 때 계산한다
  get routes() {
    const owned = routePathsOfOtherFeatures()
    return ROUTED_PAGES.filter(({ route }) => !owned.has(route)).map((page) => ({
      path: page.route,
      element: <PermissionPlaceholderPage page={page} />,
    }))
  },
  get menu() {
    const owned = menuPathsOfOtherFeatures()
    return ROUTED_PAGES.filter(({ route }) => isMenuRoute(route) && !owned.has(route)).map(({ route, title }) => ({
      path: route,
      label: title,
    }))
  },
}
