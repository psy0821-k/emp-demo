import { useMemo } from 'react'
import { createAppointmentApi } from '../appointment/appointment-api'
import { useAppointmentConnection } from '../appointment/appointment-context'
import { useAppointmentText } from '../appointment/appointment-text'
import { useMessageAction } from './useMessageAction'

export const APPOINTMENT_KEY = ['appointments'] as const

/** 발령 API. 연결이 바뀔 때만 다시 만든다 */
export function useAppointmentApi() {
  const { client, basePath } = useAppointmentConnection()
  return useMemo(() => createAppointmentApi(client, { basePath }), [client, basePath])
}

/** 발령을 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useAppointmentAction() {
  const text = useAppointmentText()
  // 발령은 직원 정보도 바꾸므로 모두 다시 받는다
  return useMessageAction({ saved: text('saved'), failed: text('actionFailed') })
}
