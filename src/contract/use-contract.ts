import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { createContractApi } from './contract-api'
import { useContractConnection } from './contract-context'
import { useContractText } from './contract-text'

export const CONTRACT_KEY = ['contract'] as const

/** 계약 관리 API. 연결이 바뀔 때만 다시 만든다 */
export function useContractApi() {
  const { client } = useContractConnection()
  return useMemo(() => createContractApi(client), [client])
}

/** 계약 관리을(를) 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useContractAction() {
  const text = useContractText()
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
