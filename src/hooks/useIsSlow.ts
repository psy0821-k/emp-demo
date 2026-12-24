import { useEffect, useState } from 'react'
import { SLOW_LOGIN_NOTICE_MS } from '../configs/limits'

/** 진행 중인 상태가 로그인 안내 시간을 넘겼는지 알려 준다 */
export function useIsSlow(isPending: boolean): boolean {
  const [isSlow, setIsSlow] = useState(false)
  useEffect(() => {
    if (!isPending) return
    const timer = setTimeout(() => setIsSlow(true), SLOW_LOGIN_NOTICE_MS)
    return () => {
      clearTimeout(timer)
      setIsSlow(false)
    }
  }, [isPending])
  return isSlow
}
