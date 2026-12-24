import { useCallback, useContext, useSyncExternalStore } from 'react'
import { PERMISSION_PAGES } from '../configs/permission-pages'
import type { PageId } from '../configs/permission-pages'
import { PermissionContext, can, selectPermissionState, verifyAccess } from '../auth/permission-store'
import type { PermissionState } from '../auth/permission-store'
import type { CrudAction } from '../types/permission-types'
import { findPermissionPage, isOpenPath } from '../utils/permission-routes'
import { useAuth } from './useAuth'

/** 로그인 사용자의 권한. PermissionProvider 안에서 쓴다 */
export function usePermission() {
  const store = useContext(PermissionContext)
  if (store === null) throw new Error('usePermission은 PermissionProvider 안에서 써야 합니다.')
  const auth = useAuth()
  const { getState, revalidate } = auth
  const stored = useSyncExternalStore(store.subscribe, store.getState, store.getState)
  const state = selectPermissionState(stored, auth.user)

  // 로그인 여부를 아직 모르는 상태를 "권한 없음"으로 보지 않는다
  let status: PermissionState['status'] = state.status
  let error = state.error
  if (auth.status === 'loading') status = 'loading'
  if (auth.status === 'unavailable') {
    status = 'error'
    error = 'failed'
  }

  /** 로그인 상태와 권한을 다시 확인한다 */
  const verify = useCallback(() => verifyAccess({ getState, revalidate }, store), [getState, revalidate, store])

  const retry = async () => {
    if (auth.status === 'unavailable') return auth.restore()
    // 인증 오류는 로그인 상태부터 다시 확인한다
    if (error === 'unauthorized') {
      await verify()
      return
    }
    return store.retry()
  }

  return {
    status,
    error,
    can: (pageId: PageId, action: CrudAction) => can(state, pageId, action),
    retry,
    verify,
  }
}

/**
 * 현재 사용자가 이 경로의 권한 페이지에서 해당 동작을 할 수 있는지. 등록, 수정 같은 버튼을 보일지 정한다.
 * 화면 편의일 뿐이며 서버가 쓰기 권한을 최종으로 검증한다. 권한 페이지로 등록하지 않았으면 거짓이다.
 */
export function useCanEdit(route: string, action: CrudAction = 'update'): boolean {
  const { can } = usePermission()
  const page = PERMISSION_PAGES.find((item) => item.route === route)
  return page !== undefined && can(page.id, action)
}

/** 홈과 기능이 열어 둔 경로는 항상 보이고, 권한 페이지는 조회 권한이 있을 때만 보인다. 등록하지 않은 경로는 숨긴다 */
export function usePermissionMenu(): (path: string) => boolean {
  const { can } = usePermission()
  return (path) => {
    if (path === '/' || isOpenPath(path)) return true
    const page = findPermissionPage(path)
    return page !== undefined && can(page.id, 'read')
  }
}
