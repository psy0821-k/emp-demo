import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Outlet, useLocation } from 'react-router'
import type { PageId } from '../configs/permission-pages'
import type { CrudAction } from '../types/permission-types'
import { usePermissionText } from '../locales/permission-text'
import { usePermission } from '../hooks/usePermission'

interface PermissionGuardProps {
  pageId: PageId
  action: CrudAction
  /** 권한이 없을 때 대신 보여 줄 내용 */
  fallback?: ReactNode | undefined
  children: ReactNode
}

/** 권한이 있을 때만 버튼 같은 화면 일부를 보여 준다 */
export function PermissionGuard({ pageId, action, fallback = null, children }: PermissionGuardProps) {
  const { can } = usePermission()
  return can(pageId, action) ? children : fallback
}

interface PermissionRouteProps {
  pageId: PageId
  /** 확인할 동작. 기본은 조회다 */
  action?: CrudAction | undefined
  /** 권한을 확인하는 동안 보여 줄 화면 */
  fallback?: ReactNode | undefined
  /** 권한이 없을 때 보여 줄 화면 */
  forbidden: ReactNode
}

/** 조회(`action`을 주면 그 동작) 권한이 있는 사용자에게만 페이지를 보여 준다. 로그인 검사는 ProtectedRoute가 한다 */
export function PermissionRoute(props: PermissionRouteProps) {
  const { pathname } = useLocation()
  // 경로마다 새로 만들어 이전 경로의 확인 결과를 이어받지 않는다
  return <VerifiedOutlet key={pathname} {...props} />
}

/** 권한 변경은 화면을 이동할 때 반영한다. 확인이 끝나기 전에는 페이지를 그리지 않는다 */
function VerifiedOutlet({ pageId, action = 'read', fallback, forbidden }: PermissionRouteProps) {
  const { status, error, can, retry, verify } = usePermission()
  const text = usePermissionText()
  const [check, setCheck] = useState<'checking' | 'verified' | 'failed'>('checking')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let isActive = true
    void verify().then((isVerified) => {
      if (isActive) setCheck(isVerified ? 'verified' : 'failed')
    })
    return () => {
      isActive = false
    }
  }, [verify, attempt])

  const checkAgain = () => {
    setCheck('checking')
    setAttempt((previous) => previous + 1)
  }

  if (check === 'checking' || status === 'loading') {
    return fallback === undefined ? <p role="status">{text('checking')}</p> : fallback
  }
  if (check === 'failed' || status === 'error') {
    return (
      <>
        <p role="alert">{text(error ?? 'failed')}</p>
        <button type="button" onClick={check === 'failed' ? checkAgain : () => void retry()}>
          {text('retry')}
        </button>
      </>
    )
  }
  return can(pageId, action) ? <Outlet /> : forbidden
}
