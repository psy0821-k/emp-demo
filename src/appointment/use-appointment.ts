import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { createAppointmentApi } from './appointment-api'
import { useAppointmentConnection } from './appointment-context'
import { useAppointmentText } from './appointment-text'

export const APPOINTMENT_KEY = ['appointments'] as const

/** 발령 API. 연결이 바뀔 때만 다시 만든다 */
export function useAppointmentApi() {
  const { client, basePath } = useAppointmentConnection()
  return useMemo(() => createAppointmentApi(client, { basePath }), [client, basePath])
}

/** 발령을 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useAppointmentAction() {
  const text = useAppointmentText()
  const queryClient = useQueryClient()
  const [message, setMessage] = useState<{ kind: 'error' | 'done'; text: string } | null>(null)
  const action = useMutation({
    mutationFn: (request: () => Promise<void>) => request(),
    onSuccess: () => setMessage({ kind: 'done', text: text('saved') }),
    onError: () => setMessage({ kind: 'error', text: text('actionFailed') }),
    // 발령은 직원 정보도 바꾸므로 모두 다시 받는다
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
