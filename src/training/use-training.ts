import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { createTrainingApi } from './training-api'
import { useTrainingConnection } from './training-context'
import { useTrainingText } from './training-text'

export const TRAINING_KEY = ['training'] as const

/** 교육 API. 연결이 바뀔 때만 다시 만든다 */
export function useTrainingApi() {
  const { client } = useTrainingConnection()
  return useMemo(() => createTrainingApi(client), [client])
}

/** 교육을(를) 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useTrainingAction() {
  const text = useTrainingText()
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
