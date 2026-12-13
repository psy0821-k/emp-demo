import type { ReactNode } from 'react'
import { queryClient } from '../../api/query-client'
import { authSession } from '../../auth/auth-instance'
import { AuthProvider } from '../../auth/auth-state'
import { onUserChange } from '../../auth/auth-sync'

// 로그아웃하거나 다른 계정으로 바뀌면 이전 사용자가 조회한 데이터를 지운다
onUserChange(authSession, () => queryClient.clear())

export function AuthFeatureProvider({ children }: { children: ReactNode }) {
  return <AuthProvider session={authSession}>{children}</AuthProvider>
}
