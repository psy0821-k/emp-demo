import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { createPayrollApi } from './payroll-api'
import { usePayrollConnection } from './payroll-context'
import { usePayrollText } from './payroll-text'

export const PAYROLL_KEY = ['payroll'] as const

/** 급여 API. 연결이 바뀔 때만 다시 만든다 */
export function usePayrollApi() {
  const { client, basePath } = usePayrollConnection()
  return useMemo(() => createPayrollApi(client, { basePath }), [client, basePath])
}

/** 급여를 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function usePayrollAction() {
  const text = usePayrollText()
  const queryClient = useQueryClient()
  const [message, setMessage] = useState<{ kind: 'error' | 'done'; text: string } | null>(null)
  const action = useMutation({
    mutationFn: (request: () => Promise<void>) => request(),
    onSuccess: () => setMessage({ kind: 'done', text: text('saved') }),
    onError: () => setMessage({ kind: 'error', text: text('actionFailed') }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: PAYROLL_KEY }),
  })
  return {
    message,
    isPending: action.isPending,
    run(request: () => Promise<void>) {
      if (action.isPending) return
      setMessage(null)
      action.mutate(request)
    },
  }
}
