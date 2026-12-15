import { useContext, useSyncExternalStore } from 'react'
import { AuthContext } from '../contexts/AuthContext'

/** 인증 상태와 동작. AuthProvider 안에서 쓴다 */
export function useAuth() {
  const session = useContext(AuthContext)
  if (session === null) throw new Error('useAuth는 AuthProvider 안에서 써야 합니다.')
  const state = useSyncExternalStore(session.subscribe, session.getState, session.getState)
  const { apiBaseUrl, client, getState, login, logout, signInWith, restore, revalidate } = session
  return { ...state, apiBaseUrl, client, getState, login, logout, signInWith, restore, revalidate }
}
