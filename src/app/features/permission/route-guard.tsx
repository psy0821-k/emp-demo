import { Outlet, useLocation } from 'react-router'
import { ForbiddenPage } from '../../../pages/Forbidden'
import { PermissionRoute } from '../../../auth/permission-route'
import { isOpenPath } from '../../../utils/open-path'
import { resolveRouteAccess } from './aliases'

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
