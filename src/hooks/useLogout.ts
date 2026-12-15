import { useState } from 'react'
import { getServerError } from '../utils/server-error'
import { useAuth } from './useAuth'

/** 로그아웃 버튼에 쓰는 상태. 서버 요청이 실패하면 error에 문구를 담는다 */
export function useLogout() {
  const { logout } = useAuth()
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string>()

  const run = async () => {
    setIsPending(true)
    setError(undefined)
    try {
      await logout()
    } catch (caught) {
      setError(getServerError(caught).message)
    } finally {
      setIsPending(false)
    }
  }

  return { logout: run, isPending, error }
}
