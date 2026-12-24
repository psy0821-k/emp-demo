import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useIsSlow } from '../hooks/useIsSlow'

interface ProtectedRouteProps {
  loginPath?: string | undefined
  /** 로그인 상태를 확인하는 동안 보여 줄 화면 */
  fallback?: ReactNode | undefined
}

/**
 * 로그인하지 않은 사용자를 로그인 화면으로 보낸다. 페이지 권한 검사는 하지 않는다.
 * 확인이 늦거나 실패해도 로그인 화면(체험 계정 안내)은 보여 준다. 실패는 그 화면에서 알리고 다시 시도하게 한다
 */
export function ProtectedRoute({ loginPath = '/login', fallback = null }: ProtectedRouteProps) {
  const { status } = useAuth()
  const location = useLocation()
  const isSlow = useIsSlow(status === 'loading')
  if (status === 'loading' && !isSlow) return fallback
  if (status !== 'authenticated') {
    return <Navigate to={loginPath} replace state={{ from: location }} />
  }
  return <Outlet />
}
