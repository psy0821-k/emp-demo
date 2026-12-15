import { useEffect, useId, useRef } from 'react'
import type { ReactNode, RefObject, SyntheticEvent } from 'react'

interface ModalProps {
  open: boolean
  /** Esc, 바깥 클릭, 닫기 버튼으로 닫으려 할 때 부른다. 여기서 open을 false로 바꾼다 */
  onClose: () => void
  title: string
  children: ReactNode
  /** false면 Esc와 바깥 클릭으로 닫히지 않는다. 처리 중일 때 쓴다. 기본 true */
  isDismissible?: boolean | undefined
  /** 열릴 때 처음 초점을 줄 요소. 없으면 브라우저 기본(첫 입력 요소) */
  initialFocusRef?: RefObject<HTMLElement | null> | undefined
  /** 확인이 필요한 경고 창이면 'alertdialog'. 기본 'dialog' */
  role?: 'dialog' | 'alertdialog' | undefined
}

/**
 * 모달 창. 브라우저 기본 <dialog>를 쓰므로 초점이 창 안에 갇히고, 뒤 화면은 눌리지 않으며,
 * Esc로 닫힌다. 닫으면 열기 전에 있던 요소로 초점이 돌아가고 뒤 화면 스크롤이 풀린다.
 */
export function Modal({ open, onClose, title, children, isDismissible = true, initialFocusRef, role = 'dialog' }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    if (!open) return undefined
    const dialog = dialogRef.current
    if (dialog === null) return undefined

    const previousFocus = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    if (!dialog.open) dialog.showModal()
    initialFocusRef?.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      if (dialog.open) dialog.close()
      if (previousFocus instanceof HTMLElement) previousFocus.focus()
    }
  }, [open, initialFocusRef])

  if (!open) return null

  // 브라우저가 알아서 닫지 않게 막고, 닫을지는 부른 쪽이 정한다
  function handleCancel(event: SyntheticEvent<HTMLDialogElement>): void {
    event.preventDefault()
    if (isDismissible) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      role={role}
      aria-labelledby={titleId}
      aria-modal="true"
      onCancel={handleCancel}
      onClick={(event) => {
        // 창 바깥(배경)을 눌렀을 때만 닫는다
        if (event.target === event.currentTarget && isDismissible) onClose()
      }}
      style={{ maxWidth: 'min(480px, calc(100vw - 32px))', padding: 20, borderRadius: 8 }}
    >
      <h2 id={titleId} style={{ marginTop: 0, fontSize: '1.125rem' }}>
        {title}
      </h2>
      {children}
    </dialog>
  )
}
