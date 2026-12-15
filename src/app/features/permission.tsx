import type { AppFeature } from '../app-feature'
import { PermissionFeatureProvider } from './permission-feature-provider'
import { PermissionPlaceholderPage } from './permission-placeholder-page'
import { PermissionRouteGuard } from './permission-route-guard'
import { menuPathsOfOtherFeatures, routePathsOfOtherFeatures } from './other-feature-paths'
import { ROUTED_PAGES, isMenuRoute } from './permission-routes'
import { usePermissionMenu } from '../../hooks/usePermissionMenu'

export const permissionFeature: AppFeature = {
  name: '권한',
  Provider: PermissionFeatureProvider,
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
