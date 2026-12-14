import { useMemo } from 'react'
import { createAttendanceApi } from './attendance-api'
import { useAttendanceConnection } from './attendance-context'
import { useAttendanceText } from './attendance-text'
import { useMessageAction } from '../action-message/use-message-action'

export const ATTENDANCE_KEY = ['attendance'] as const

/** 근태 API. 연결이 바뀔 때만 다시 만든다 */
export function useAttendanceApi() {
  const { client, basePath } = useAttendanceConnection()
  return useMemo(() => createAttendanceApi(client, { basePath }), [client, basePath])
}

/** 근태를 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useAttendanceAction() {
  const text = useAttendanceText()
  return useMessageAction({ saved: text('saved'), failed: text('actionFailed'), queryKey: ATTENDANCE_KEY })
}
