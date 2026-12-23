import { lazy } from 'react'
import type { ComponentType } from 'react'

/** 화면 코드를 그 화면을 처음 열 때 받는다. 모듈에서 name으로 내보낸 컴포넌트를 쓴다 */
export function lazyPage<K extends string, P extends object>(load: () => Promise<Record<K, ComponentType<P>>>, name: K) {
  return lazy(async () => ({ default: (await load())[name] }))
}
