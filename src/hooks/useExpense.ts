import { useMemo } from 'react'
import { createExpenseApi } from '../services/expense-api'
import { useExpenseConnection } from '../contexts/ExpenseContext'
import { useExpenseText } from '../locales/expense-text'
import { useMessageAction } from './useMessageAction'
import { EXPENSE_KEY } from '../configs/query-keys'

/** 경비 API. 연결이 바뀔 때만 다시 만든다 */
export function useExpenseApi() {
  const { client, basePath } = useExpenseConnection()
  return useMemo(() => createExpenseApi(client, { basePath }), [client, basePath])
}

/** 경비를 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useExpenseAction() {
  const text = useExpenseText()
  return useMessageAction({ saved: text('saved'), failed: text('actionFailed'), queryKey: EXPENSE_KEY })
}
