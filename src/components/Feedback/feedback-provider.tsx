import type { ReactNode } from 'react'
import { ConfirmHost } from './confirm-host'
import { ToastHost } from './toast-host'

/** 알림과 확인 창이 그려질 자리를 앱에 한 번만 둔다 */
export function FeedbackProvider({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <ToastHost />
      <ConfirmHost />
    </>
  )
}
