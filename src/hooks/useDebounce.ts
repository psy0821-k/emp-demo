import { useEffect, useState } from 'react'

import { DEFAULT_DELAY_MS } from '../configs/limits'
/** `value`가 `delayMs` 동안 바뀌지 않으면 그때의 값을 돌려준다. 처음에는 받은 값을 그대로 돌려준다 */
export function useDebounce<T>(value: T, delayMs: number = DEFAULT_DELAY_MS): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])

  return debounced
}
