import { usePermission } from './usePermission'
import { isOpenPath } from '../app/features/open-paths'
import { findPermissionPage } from '../app/features/permission-routes'

/** 홈과 기능이 열어 둔 경로는 항상 보이고, 권한 페이지는 조회 권한이 있을 때만 보인다. 등록하지 않은 경로는 숨긴다 */
export function usePermissionMenu(): (path: string) => boolean {
  const { can } = usePermission()
  return (path) => {
    if (path === '/' || isOpenPath(path)) return true
    const page = findPermissionPage(path)
    return page !== undefined && can(page.id, 'read')
  }
}
