import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { ConnectionError } from './connection-error'
import { useAuth } from './use-auth'

interface ProtectedRouteProps {
  loginPath?: string | undefined
  /** 로그인 상태를 확인하는 동안 보여 줄 화면 */
  fallback?: ReactNode | undefined
  /** 로그인 상태를 확인하지 못했을 때의 화면. 없으면 다시 시도 안내를 보여 준다 */
  errorFallback?: ReactNode | undefined
}

/** 로그인하지 않은 사용자를 로그인 화면으로 보낸다. 페이지 권한 검사는 하지 않는다 */
export function ProtectedRoute({
  loginPath = '/login',
  fallback = null,
  errorFallback,
}: ProtectedRouteProps) {
  const { status, restore } = useAuth()
  const location = useLocation()
  if (status === 'loading') return fallback
  // 네트워크 오류를 로그아웃으로 보지 않는다
  if (status === 'unavailable') {
    return errorFallback ?? <ConnectionError onRetry={() => void restore()} />
  }
  if (status === 'anonymous') {
    return <Navigate to={loginPath} replace state={{ from: location }} />
  }
  return <Outlet />
}
