import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useInventoryText } from '../inventory/inventory-text'
import type { InventoryTextKey } from '../inventory/inventory-text-keys'
import { INVENTORY_KEY } from '../configs/query-keys'

/** 재고를 바꾸는 요청의 공통 처리: 중복 제출 방지, 결과 안내, 성공하면 폼 비우기와 목록 새로 받기 */
export function useStockAction(doneKey: InventoryTextKey, onDone: () => void) {
  const text = useInventoryText()
  const queryClient = useQueryClient()
  const [message, setMessage] = useState<{ kind: 'error' | 'done'; text: string } | null>(null)
  const action = useMutation({
    mutationFn: (request: () => Promise<void>) => request(),
    onSuccess: async () => {
      onDone()
      setMessage({ kind: 'done', text: text(doneKey) })
      await queryClient.invalidateQueries({ queryKey: INVENTORY_KEY })
    },
    onError: async () => {
      setMessage({ kind: 'error', text: text('actionFailed') })
      // 다른 사람이 먼저 바꿔 거절됐을 수 있으므로 최신 재고를 다시 받는다
      await queryClient.invalidateQueries({ queryKey: INVENTORY_KEY })
    },
  })

  return {
    message,
    isPending: action.isPending,
    /** 입력 오류가 있으면 보여 주고, 없으면 요청을 보낸다 */
    submit(error: InventoryTextKey | undefined, request: () => Promise<void>) {
      if (action.isPending) return
      if (error !== undefined) {
        setMessage({ kind: 'error', text: text(error) })
        return
      }
      setMessage(null)
      action.mutate(request)
    },
  }
}
