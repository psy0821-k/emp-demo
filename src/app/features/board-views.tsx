import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { BoardClientContext } from '../../contexts/BoardContext'
import { BoardPage } from '../../pages/Board'
import { PostDetailPage } from '../../pages/BoardPostDetail'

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
