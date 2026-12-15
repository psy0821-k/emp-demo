import { useCallback, useContext, useSyncExternalStore } from 'react'
import type { PageId } from '../configs/permission-pages'
import { PermissionContext } from '../contexts/PermissionContext'
import { selectPermissionState, verifyAccess } from '../auth/permission-store'
import type { PermissionState } from '../auth/permission-store'
import type { CrudAction } from '../types/permission-types'
import { can } from '../auth/permissions'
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
