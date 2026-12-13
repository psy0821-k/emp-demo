import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { createAttendanceApi } from './attendance-api'
import { useAttendanceConnection } from './attendance-context'
import { useAttendanceText } from './attendance-text'

export const ATTENDANCE_KEY = ['attendance'] as const

/** 근태 API. 연결이 바뀔 때만 다시 만든다 */
export function useAttendanceApi() {
  const { client, basePath } = useAttendanceConnection()
  return useMemo(() => createAttendanceApi(client, { basePath }), [client, basePath])
}

/** 근태를 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useAttendanceAction() {
  const text = useAttendanceText()
  const queryClient = useQueryClient()
  const [message, setMessage] = useState<{ kind: 'error' | 'done'; text: string } | null>(null)
  const action = useMutation({
    mutationFn: (request: () => Promise<void>) => request(),
    onSuccess: () => setMessage({ kind: 'done', text: text('saved') }),
    onError: () => setMessage({ kind: 'error', text: text('actionFailed') }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ATTENDANCE_KEY }),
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
