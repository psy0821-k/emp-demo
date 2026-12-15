import { createConfirmStore } from './confirm-store'
import type { ConfirmOptions } from './confirm-store'

/** 앱 전체가 함께 쓰는 확인 대화상자 저장소. <ConfirmHost />가 이것을 읽어 그린다 */
export const confirmStore = createConfirmStore()

/** 확인하면 true, 취소하거나 Esc로 닫으면 false. 문구는 글자로만 표시한다 */
export function confirm(options: ConfirmOptions): Promise<boolean> {
  return confirmStore.open(options)
}
