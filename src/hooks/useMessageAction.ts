import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { QueryKey } from '@tanstack/react-query'
import { useState } from 'react'

interface MessageActionOptions {
  /** 성공, 실패 안내 문구 */
  saved: string
  failed: string
  /** 끝나면 다시 받을 조회. 없으면 모두 다시 받는다 */
  queryKey?: QueryKey | undefined
}

/** 값을 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기. 처리 중에는 다시 보내지 않는다 */
export function useMessageAction({ saved, failed, queryKey }: MessageActionOptions) {
  const queryClient = useQueryClient()
  const [message, setMessage] = useState<{ kind: 'error' | 'done'; text: string } | null>(null)
  const action = useMutation({
    mutationFn: (request: () => Promise<void>) => request(),
    onSuccess: () => setMessage({ kind: 'done', text: saved }),
    onError: () => setMessage({ kind: 'error', text: failed }),
    onSettled: () => queryClient.invalidateQueries(queryKey === undefined ? {} : { queryKey }),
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
