import { useCallback, useReducer, useRef } from 'react'
import { failAll, summarizeResult } from '../utils/bulk-result'
import { bulkRunReducer } from '../utils/bulk-run-state'
import type { BulkRunState } from '../utils/bulk-run-state'
import type { BulkAction, BulkRunResult } from '../types/bulk-types'

interface BulkRun {
  state: BulkRunState
  ask: (action: BulkAction) => void
  cancel: () => void
  dismiss: () => void
  /** 동작을 실행한다. 이미 실행 중이면 아무것도 하지 않고 undefined를 돌려준다 */
  execute: (action: BulkAction, ids: readonly string[]) => Promise<BulkRunResult | undefined>
}

/** 일괄 처리의 실행 상태. 실행 중 재실행을 막고, 던지면 전체 실패로 정리한다(원인 내용은 쓰지 않는다) */
export function useBulkRun(): BulkRun {
  const [state, dispatch] = useReducer(bulkRunReducer, { phase: 'idle' })
  const runningRef = useRef(false)

  const execute = useCallback(async (action: BulkAction, ids: readonly string[]) => {
    if (runningRef.current) return undefined
    runningRef.current = true
    dispatch({ type: 'start', actionId: action.id })
    let outcome: BulkRunResult
    try {
      outcome = summarizeResult(ids, await action.run(ids))
    } catch {
      outcome = failAll(ids)
    }
    runningRef.current = false
    dispatch({ type: 'finish', outcome })
    return outcome
  }, [])

  const ask = useCallback((action: BulkAction) => dispatch({ type: 'ask', actionId: action.id }), [])
  const cancel = useCallback(() => dispatch({ type: 'cancel' }), [])
  const dismiss = useCallback(() => dispatch({ type: 'dismiss' }), [])

  return { state, ask, cancel, dismiss, execute }
}
