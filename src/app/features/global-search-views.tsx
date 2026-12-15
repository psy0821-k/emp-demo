import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { SearchClientContext } from '../../global-search/global-search-context'
import { SearchPage } from '../../pages/GlobalSearch'
import { useCanSee } from '../../hooks/useCanSee'

const connection = { client: httpClient }

export function GlobalSearchProvider({ children }: { children: ReactNode }) {
  return <SearchClientContext.Provider value={connection}>{children}</SearchClientContext.Provider>
}

// 볼 권한이 없는 화면의 결과는 숨긴다
export function GlobalSearchRoute() {
  return <SearchPage canSee={useCanSee()} />
}
