import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { createAssetApi } from './asset-api'
import { useAssetConnection } from './asset-context'
import { useAssetText } from './asset-text'

export const ASSET_KEY = ['assets'] as const

/** 자산 API. 연결이 바뀔 때만 다시 만든다 */
export function useAssetApi() {
  const { client } = useAssetConnection()
  return useMemo(() => createAssetApi(client), [client])
}

/** 부서와 담당자 선택지 */
export function useAssetOptions() {
  const api = useAssetApi()
  return useQuery({ queryKey: [...ASSET_KEY, 'options'], queryFn: ({ signal }) => api.options(signal) })
}

/** 자산을 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useAssetAction() {
  const text = useAssetText()
  const queryClient = useQueryClient()
  const [message, setMessage] = useState<{ kind: 'error' | 'done'; text: string } | null>(null)
  const action = useMutation({
    mutationFn: (request: () => Promise<void>) => request(),
    onSuccess: () => setMessage({ kind: 'done', text: text('saved') }),
    onError: () => setMessage({ kind: 'error', text: text('actionFailed') }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ASSET_KEY }),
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
