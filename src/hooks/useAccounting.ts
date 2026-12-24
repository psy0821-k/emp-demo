import { useMemo } from 'react'
import { createAccountingApi } from '../services/accounting-api'
import { useAccountingConnection } from '../contexts/AccountingContext'
import { useAccountingText } from '../locales/accounting-text'
import { useMessageAction } from './useMessageAction'
import { ACCOUNTING_KEY } from '../configs/query-keys'

/** 회계 API. 연결이 바뀔 때만 다시 만든다 */
export function useAccountingApi() {
  const { client } = useAccountingConnection()
  return useMemo(() => createAccountingApi(client), [client])
}

/** 전표를 저장하는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useAccountingAction() {
  const text = useAccountingText()
  return useMessageAction({ saved: text('saved'), failed: text('actionFailed'), queryKey: ACCOUNTING_KEY })
}
