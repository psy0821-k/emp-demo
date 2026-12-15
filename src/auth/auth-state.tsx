import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { AuthContext } from '../contexts/AuthContext'
import type { AuthSession } from '../contexts/AuthContext'
import { syncAuthSession } from './auth-sync'

interface AuthProviderProps {
  session: AuthSession
  children: ReactNode
}

/** 인증 상태를 앱에 제공한다. 접속 때 복구하고, 다른 탭과 상태를 맞춘다 */
export function AuthProvider({ session, children }: AuthProviderProps) {
  useEffect(() => {
    const stopSync = syncAuthSession(session)
    void session.restore()
    return stopSync
  }, [session])
  return <AuthContext.Provider value={session}>{children}</AuthContext.Provider>
}
