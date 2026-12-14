import { useRef, useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'
import { confirmStore } from './confirm'
import { useFeedbackText } from './feedback-text'
import { Modal } from './modal'

const DANGER_COLOR = 'var(--emp-color-danger, #b91c1c)'

const BUTTON_ROW_STYLE: CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 8,
  marginTop: 16,
}

/**
 * 확인 대화상자를 그리는 자리. 앱 최상단에 한 번만 둔다.
 * 위험 동작은 취소에 먼저 초점을 두어 Enter를 잘못 눌러도 실행되지 않는다.
 */
export function ConfirmHost() {
  const state = useSyncExternalStore(confirmStore.subscribe, confirmStore.getSnapshot, confirmStore.getSnapshot)
  const text = useFeedbackText()
  const cancelRef = useRef<HTMLButtonElement>(null)
  const confirmRef = useRef<HTMLButtonElement>(null)

  if (state === null) return null

  const { options, isPending, hasFailed, errorMessage } = state
  const isDanger = options.danger === true

  return (
    <Modal
      open
      role="alertdialog"
      title={options.title}
      onClose={confirmStore.cancel}
      isDismissible={!isPending}
      initialFocusRef={isDanger ? cancelRef : confirmRef}
    >
      {options.message !== undefined && <p style={{ margin: 0, overflowWrap: 'anywhere' }}>{options.message}</p>}
      {hasFailed && (
        <p role="alert" style={{ color: DANGER_COLOR, marginBottom: 0 }}>
          {errorMessage ?? text('failed')}
        </p>
      )}
      <div style={BUTTON_ROW_STYLE}>
        <button ref={cancelRef} type="button" disabled={isPending} onClick={confirmStore.cancel}>
          {options.cancelLabel ?? text('cancel')}
        </button>
        <button
          ref={confirmRef}
          type="button"
          disabled={isPending}
          aria-busy={isPending}
          onClick={() => void confirmStore.accept()}
          style={
            isDanger ? { background: DANGER_COLOR, color: 'var(--emp-color-danger-text, #fff)', borderColor: DANGER_COLOR } : undefined
          }
        >
          {isPending ? text('processing') : (options.confirmLabel ?? text('confirm'))}
        </button>
      </div>
    </Modal>
  )
}
