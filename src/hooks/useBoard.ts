import { useMemo } from 'react'
import { createBoardApi } from '../board/board-api'
import { useBoardConnection } from '../board/board-context'
import { useBoardText } from '../board/board-text'
import { useMessageAction } from './useMessageAction'

export const BOARD_KEY = ['board'] as const

/** 게시판 API. 연결이 바뀔 때만 다시 만든다 */
export function useBoardApi() {
  const { client } = useBoardConnection()
  return useMemo(() => createBoardApi(client), [client])
}

/** 게시판을(를) 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useBoardAction() {
  const text = useBoardText()
  return useMessageAction({ saved: text('saved'), failed: text('actionFailed') })
}
