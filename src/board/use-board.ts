import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { createBoardApi } from './board-api'
import { useBoardConnection } from './board-context'
import { useBoardText } from './board-text'

export const BOARD_KEY = ['board'] as const

/** 게시판 API. 연결이 바뀔 때만 다시 만든다 */
export function useBoardApi() {
  const { client } = useBoardConnection()
  return useMemo(() => createBoardApi(client), [client])
}

/** 게시판을(를) 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useBoardAction() {
  const text = useBoardText()
  const queryClient = useQueryClient()
  const [message, setMessage] = useState<{ kind: 'error' | 'done'; text: string } | null>(null)
  const action = useMutation({
    mutationFn: (request: () => Promise<void>) => request(),
    onSuccess: () => setMessage({ kind: 'done', text: text('saved') }),
    onError: () => setMessage({ kind: 'error', text: text('actionFailed') }),
    onSettled: () => queryClient.invalidateQueries(),
  })
  return {
    message,
    isPending: action.isPending,
    run(request: () => Promise<void>, onDone?: () => void) {
      if (action.isPending) return
      setMessage(null)
      action.mutate(request, onDone === undefined ? {} : { onSuccess: onDone })
    },
  }
}
