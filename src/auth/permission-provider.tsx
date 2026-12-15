import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { PermissionContext } from '../contexts/PermissionContext'
import { createPermissionStore } from './permission-store'
import type { PermissionLoader } from './permission-store'
import { useAuth } from '../hooks/useAuth'

interface PermissionProviderProps {
  /** 권한 조회 함수. 없으면 로그인 사용자 응답의 permissions를 쓴다. 처음 값만 사용한다 */
  loadPermissions?: PermissionLoader | undefined
  /** 권한 조회 시간 제한(밀리초). 기본 10초이며 처음 값만 사용한다 */
  timeoutMs?: number | undefined
  children: ReactNode
}

/** 로그인 사용자의 권한을 앱에 제공한다. AuthProvider 안에 둔다 */
export function PermissionProvider({ loadPermissions, timeoutMs, children }: PermissionProviderProps) {
  const [store] = useState(() => createPermissionStore(loadPermissions, { timeoutMs }))
  const { user, getState } = useAuth()
  useEffect(() => {
    // 늦게 실행된 효과가 이전 사용자 객체로 되돌리지 않게 지금의 사용자를 읽는다
    void store.setUser(getState().user)
  }, [store, getState, user])
  return <PermissionContext.Provider value={store}>{children}</PermissionContext.Provider>
}
