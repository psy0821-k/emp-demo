import { PERMISSION_PAGES } from '../configs/permission-pages'
import { usePermission } from './usePermission'
import type { CrudAction } from '../types/permission-types'

/**
 * 현재 사용자가 이 경로의 권한 페이지에서 해당 동작을 할 수 있는지. 등록, 수정 같은 버튼을 보일지 정한다.
 * 화면 편의일 뿐이며 서버가 쓰기 권한을 최종으로 검증한다. 권한 페이지로 등록하지 않았으면 거짓이다.
 */
export function useCanEdit(route: string, action: CrudAction = 'update'): boolean {
  const { can } = usePermission()
  const page = PERMISSION_PAGES.find((item) => item.route === route)
  return page !== undefined && can(page.id, action)
}
