import type { BulkRunResult } from '../types/bulk-types'

export type BulkRunState =
  | { phase: 'idle' }
  | { phase: 'confirming'; actionId: string }
  | { phase: 'running'; actionId: string }
  | { phase: 'done'; actionId: string; outcome: BulkRunResult }

export type BulkRunEvent =
  | { type: 'ask'; actionId: string }
  | { type: 'cancel' }
  | { type: 'start'; actionId: string }
  | { type: 'finish'; outcome: BulkRunResult }
  | { type: 'dismiss' }

/** 실행 중에는 어떤 이벤트도(완료 제외) 상태를 바꾸지 않아 중복 실행을 막는다 */
export function bulkRunReducer(state: BulkRunState, event: BulkRunEvent): BulkRunState {
  if (state.phase === 'running') {
    return event.type === 'finish' ? { phase: 'done', actionId: state.actionId, outcome: event.outcome } : state
  }
  switch (event.type) {
    case 'ask':
      return { phase: 'confirming', actionId: event.actionId }
    case 'start':
      return { phase: 'running', actionId: event.actionId }
    case 'cancel':
      return state.phase === 'confirming' ? { phase: 'idle' } : state
    case 'dismiss':
      return state.phase === 'done' ? { phase: 'idle' } : state
    case 'finish':
      return state
  }
}
