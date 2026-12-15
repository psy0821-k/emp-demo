import { useMemo } from 'react'
import { createPayrollApi } from '../payroll/payroll-api'
import { usePayrollConnection } from '../payroll/payroll-context'
import { usePayrollText } from '../payroll/payroll-text'
import { useMessageAction } from './useMessageAction'

export const PAYROLL_KEY = ['payroll'] as const

/** 급여 API. 연결이 바뀔 때만 다시 만든다 */
export function usePayrollApi() {
  const { client, basePath } = usePayrollConnection()
  return useMemo(() => createPayrollApi(client, { basePath }), [client, basePath])
}

/** 급여를 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function usePayrollAction() {
  const text = usePayrollText()
  return useMessageAction({ saved: text('saved'), failed: text('actionFailed'), queryKey: PAYROLL_KEY })
}
