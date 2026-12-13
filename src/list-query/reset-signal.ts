import { useSyncExternalStore } from 'react'

let resetCount = 0
const listeners = new Set<() => void>()

/** 초기화했음을 알린다. URL에 아직 반영하지 않은 입력은 URL만 봐서는 지울 수 없다 */
export function notifyReset(): void {
  resetCount += 1
  listeners.forEach((listener) => listener())
}

export function subscribeReset(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getResetCount(): number {
  return resetCount
}

/** 초기화할 때마다 값이 바뀐다 */
export function useResetCount(): number {
  return useSyncExternalStore(subscribeReset, getResetCount, getResetCount)
}
