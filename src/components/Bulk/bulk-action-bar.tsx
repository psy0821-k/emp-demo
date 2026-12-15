import { useRef } from 'react'
import type { CSSProperties } from 'react'
import { Modal } from '../Feedback'
import { exceedsLimit } from '../../utils/bulk-result'
import { useBulkText } from '../../locales/bulk-text'
import type { BulkAction, BulkRunResult } from '../../types/bulk-types'
import { useBulkRun } from '../../hooks/useBulkRun'

interface BulkActionBarProps {
  /** 선택한 항목의 id. 표의 행 선택이나 다른 목록의 선택을 그대로 넘긴다 */
  selectedIds: readonly string[]
  actions: readonly BulkAction[]
  /** "선택 해제" 버튼을 눌렀을 때 */
  onClearSelection: () => void
  /** 실행이 끝났을 때(성공, 실패 건별 결과). 선택 갱신과 목록 새로고침은 여기서 한다 */
  onComplete?: ((action: BulkAction, result: BulkRunResult) => void) | undefined
  /** 한 번에 처리할 최대 건수. 넘으면 실행하지 않고 안내한다 */
  maxItems?: number | undefined
}

const BAR_STYLE: CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }

/**
 * 선택한 항목을 한꺼번에 처리하는 막대. 선택이 없으면 그리지 않는다.
 * 위험 동작은 확인 창을 거치고, 실행 중에는 버튼을 잠그며, 끝나면 건별 결과를 보인다.
 * 화면의 선택 id는 서버가 다시 확인해야 한다(권한, 대상 존재 여부).
 */
export function BulkActionBar({ selectedIds, actions, onClearSelection, onComplete, maxItems }: BulkActionBarProps) {
  const text = useBulkText()
  const { state, ask, cancel, dismiss, execute } = useBulkRun()
  const cancelRef = useRef<HTMLButtonElement>(null)

  const isRunning = state.phase === 'running'
  const currentAction = state.phase === 'idle' ? undefined : actions.find((action) => action.id === state.actionId)
  const isOverLimit = exceedsLimit(selectedIds.length, maxItems)

  const run = async (action: BulkAction, ids: readonly string[]) => {
    const result = await execute(action, ids)
    if (result !== undefined) onComplete?.(action, result)
  }

  const press = (action: BulkAction) => {
    if (action.danger === true) ask(action)
    else void run(action, selectedIds)
  }

  if (selectedIds.length === 0 && state.phase !== 'done') return null

  return (
    <div role="toolbar" aria-label={text('selected')} aria-busy={isRunning} style={BAR_STYLE}>
      <strong>
        {text('selected')}: {selectedIds.length}
      </strong>
      {actions.map((action) => (
        <button key={action.id} type="button" disabled={isRunning || isOverLimit || selectedIds.length === 0} onClick={() => press(action)}>
          {action.label}
        </button>
      ))}
      <button type="button" disabled={isRunning} onClick={onClearSelection}>
        {text('clearSelection')}
      </button>
      {isOverLimit && <span role="alert">{text('overLimit')}</span>}
      {isRunning && <span role="status">{text('processing')}</span>}
      {state.phase === 'done' && currentAction !== undefined && (
        <div role="status" style={{ flexBasis: '100%' }}>
          {currentAction.label} - {text('succeeded')}: {state.outcome.succeeded.length}, {text('failedCount')}:{' '}
          {state.outcome.failed.length}
          {state.outcome.failed.length > 0 && (
            <>
              <p style={{ margin: '4px 0' }}>
                {text('failedIds')}: {state.outcome.failed.join(', ')}
              </p>
              <button type="button" onClick={() => void run(currentAction, state.outcome.failed)}>
                {text('retryFailed')}
              </button>{' '}
            </>
          )}
          <button type="button" onClick={dismiss}>
            {text('dismiss')}
          </button>
        </div>
      )}
      <Modal
        open={state.phase === 'confirming'}
        onClose={cancel}
        title={currentAction?.label ?? ''}
        role="alertdialog"
        initialFocusRef={cancelRef}
      >
        <p>
          {text('selected')}: {selectedIds.length}. {text('confirmMessage')}
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button ref={cancelRef} type="button" onClick={cancel}>
            {text('cancel')}
          </button>
          <button type="button" onClick={() => currentAction !== undefined && void run(currentAction, selectedIds)}>
            {text('confirm')}
          </button>
        </div>
      </Modal>
    </div>
  )
}
