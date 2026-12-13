import { createToastStore } from './toast-store'
import type { ToastOptions } from './toast-store'

/** 앱 전체가 함께 쓰는 토스트 저장소. <ToastHost />가 이것을 읽어 그린다 */
export const toastStore = createToastStore()

/**
 * 어디서나 부르는 토스트 함수. 문구는 글자로만 표시하며 HTML로 해석하지 않는다.
 * 토큰, 비밀번호 같은 비밀 값은 넣지 않는다.
 */
export const toast = {
  success: (message: string, options?: ToastOptions) => toastStore.add('success', message, options),
  error: (message: string, options?: ToastOptions) => toastStore.add('error', message, options),
  info: (message: string, options?: ToastOptions) => toastStore.add('info', message, options),
  warning: (message: string, options?: ToastOptions) => toastStore.add('warning', message, options),
  dismiss: (id: number) => toastStore.dismiss(id),
  clear: () => toastStore.clear(),
}
