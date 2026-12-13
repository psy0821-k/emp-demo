import { createContext, useContext } from 'react'
import type { BoardConnection } from './board-config'

/** 게시판 화면이 쓰는 API 클라이언트 */
export const BoardClientContext = createContext<BoardConnection | null>(null)

export function useBoardConnection(): BoardConnection {
  const connection = useContext(BoardClientContext)
  if (connection === null) throw new Error('게시판 화면은 BoardClientContext.Provider 안에서 써야 합니다.')
  return connection
}
