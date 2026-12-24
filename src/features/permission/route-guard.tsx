import { Outlet, matchPath, useLocation } from 'react-router'
import { ForbiddenPage } from '../../pages/Forbidden'
import { PermissionRoute } from '../../auth/permission-guard'
import { PERMISSION_PAGES } from '../../configs/permission-pages'
import { findPermissionPage, isOpenPath } from '../../utils/permission-routes'
import type { PageAction } from '../feature-types'
import { APP_FEATURES } from '..'

/** 경로를 열 때 확인할 권한 페이지와 동작 */
interface RouteAccess {
  page: (typeof PERMISSION_PAGES)[number]
  action: PageAction
}

/**
 * 경로에 맞는 권한 확인. 권한 페이지로 등록한 경로는 조회 권한을 보고, 등록하지 않은 하위 경로는
 * 기능이 선언한 별칭(pageAliases)의 권한 페이지와 동작을 따른다. 어느 쪽도 아니면 undefined(막는다).
 * 화면을 그릴 때 읽으므로 기능 등록 순서와 무관하다.
 */
function resolveRouteAccess(pathname: string): RouteAccess | undefined {
  const direct = findPermissionPage(pathname)
  if (direct !== undefined) return { page: direct, action: 'read' }
  for (const alias of APP_FEATURES.flatMap((feature) => feature.pageAliases ?? [])) {
    if (matchPath({ path: alias.path, end: true }, pathname) === null) continue
    const page = PERMISSION_PAGES.find((item) => item.route === alias.pageRoute)
    return page === undefined ? undefined : { page, action: alias.action }
  }
  return undefined
}

/**
 * 권한 페이지로 등록한 경로는 조회 권한을, 하위 경로는 기능이 선언한 별칭(pageAliases)의 권한을 확인해 열고,
 * 등록하지 않은 경로는 403으로 막는다. 열어 둔 경로(configs/open-paths)는 그대로 연다
 */
export function PermissionRouteGuard() {
  const { pathname } = useLocation()
  if (isOpenPath(pathname)) return <Outlet />
  const access = resolveRouteAccess(pathname)
  if (access === undefined) return <ForbiddenPage />
  return <PermissionRoute pageId={access.page.id} action={access.action} forbidden={<ForbiddenPage />} />
}
