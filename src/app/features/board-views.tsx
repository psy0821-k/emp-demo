import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { BoardClientContext } from '../../board/board-context'
import { BoardPage } from '../../board/board-page'
import { PostDetailPage } from '../../board/post-detail-page'

const connection = { client: httpClient }

export function BoardProvider({ children }: { children: ReactNode }) {
  return <BoardClientContext.Provider value={connection}>{children}</BoardClientContext.Provider>
}

export function BoardRoute() {
  return <BoardPage />
}

export function PostDetailRoute() {
  return <PostDetailPage />
}
