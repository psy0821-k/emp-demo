import type { Context, ReactNode } from 'react'
import type { HttpClient } from '../types/api-types'

/** API 클라이언트를 담은 연결값을 Context에 넣는 Provider를 만든다. 모듈마다 같은 Provider를 되풀이해 쓰지 않으려는 것이다 */
export function createClientProvider<T extends { client: HttpClient }>(context: Context<T | null>, connection: T) {
  return function ClientProvider({ children }: { children: ReactNode }) {
    return <context.Provider value={connection}>{children}</context.Provider>
  }
}
