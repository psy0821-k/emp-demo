import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { createMaintenanceApi } from '../maintenance/maintenance-api'
import { useMaintenanceConnection } from '../maintenance/maintenance-context'
import { useMaintenanceText } from '../maintenance/maintenance-text'
import { useMessageAction } from './useMessageAction'

export const MAINTENANCE_KEY = ['maintenance'] as const

/** 유지보수 API. 연결이 바뀔 때만 다시 만든다 */
export function useMaintenanceApi() {
  const { client } = useMaintenanceConnection()
  return useMemo(() => createMaintenanceApi(client), [client])
}

/** 장비와 작업자 선택지 */
export function useMaintenanceOptions() {
  const api = useMaintenanceApi()
  return useQuery({ queryKey: [...MAINTENANCE_KEY, 'options'], queryFn: ({ signal }) => api.options(signal) })
}

/** 유지보수를 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useMaintenanceAction() {
  const text = useMaintenanceText()
  // 장비 상태도 바뀌므로 모두 다시 받는다
  return useMessageAction({ saved: text('saved'), failed: text('actionFailed') })
}
