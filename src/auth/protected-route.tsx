import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { ConnectionError } from '../components/Auth'
import { useAuth } from '../hooks/useAuth'
import { useIsSlow } from '../hooks/useIsSlow'

interface ProtectedRouteProps {
  loginPath?: string | undefined
  /** 로그인 상태를 확인하는 동안 보여 줄 화면 */
  fallback?: ReactNode | undefined
  /** 로그인 상태를 확인하지 못했을 때의 화면. 없으면 다시 시도 안내를 보여 준다 */
  errorFallback?: ReactNode | undefined
}

/** 로그인하지 않은 사용자를 로그인 화면으로 보낸다. 페이지 권한 검사는 하지 않는다 */
export function ProtectedRoute({ loginPath = '/login', fallback = null, errorFallback }: ProtectedRouteProps) {
  const { status, restore } = useAuth()
  const location = useLocation()
  // 쉬던 서버는 깨어나는 데 오래 걸린다. 빈 화면으로 두지 않고 로그인 화면(체험 계정 안내)을 먼저 보여 준다
  const isSlow = useIsSlow(status === 'loading')
  if (status === 'loading' && !isSlow) return fallback
  // 네트워크 오류를 로그아웃으로 보지 않는다
  if (status === 'unavailable') {
    return errorFallback ?? <ConnectionError onRetry={() => void restore()} />
  }
  if (status === 'loading' || status === 'anonymous') {
    return <Navigate to={loginPath} replace state={{ from: location }} />
  }
  return <Outlet />
}
