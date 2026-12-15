import { useEffect, useRef, useState } from 'react'
import { ApiError } from '../../api/api-error'
import { useAdminAccountText } from '../../locales/admin-account-text'

interface ConfirmActionProps {
  /** 처음 보이는 버튼의 글자 */
  label: string
  /** 확인 단계의 질문 */
  question: string
  /** 확인했을 때 서버에 요청한다. 실패하면 던진다 */
  run: () => Promise<void>
  /** 성공했을 때 부른다 */
  onDone: () => void
}

/**
 * 행 안의 확인 단계. 버튼을 누르면 질문과 확인, 취소가 열리고 확인 버튼에 초점을 둔다.
 * 처리 중에는 다시 요청하지 못한다. 서버가 거부(403, 409)하면 고정 안내를, 그 밖의 오류는 기본 안내를 보인다.
 */
export function ConfirmAction({ label, question, run, onDone }: ConfirmActionProps) {
  const text = useAdminAccountText()
  const [isOpen, setIsOpen] = useState(false)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | undefined>()
  const pending = useRef(false)
  const confirmRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (isOpen) confirmRef.current?.focus()
  }, [isOpen])

  const confirm = async () => {
    if (pending.current) return
    pending.current = true
    setIsBusy(true)
    setError(undefined)
    try {
      await run()
      setIsOpen(false)
      onDone()
    } catch (caught) {
      const refused = caught instanceof ApiError && (caught.status === 403 || caught.status === 409)
      setError(refused ? text('actionRefused') : text('requestFailed'))
    } finally {
      pending.current = false
      setIsBusy(false)
    }
  }

  if (!isOpen) {
    return (
      <button type="button" onClick={() => setIsOpen(true)}>
        {label}
      </button>
    )
  }
  return (
    <span role="group" aria-label={label}>
      <span>{question} </span>
      {error !== undefined && <span role="alert">{error} </span>}
      <button ref={confirmRef} type="button" className="emp-button--primary" onClick={() => void confirm()} disabled={isBusy}>
        {isBusy ? text('working') : text('confirm')}
      </button>{' '}
      <button type="button" onClick={() => setIsOpen(false)} disabled={isBusy}>
        {text('cancel')}
      </button>
    </span>
  )
}
