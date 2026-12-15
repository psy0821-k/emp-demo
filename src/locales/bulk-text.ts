import type { BulkText, BulkTextKey } from './bulk-text-keys'

const MESSAGES: Record<BulkTextKey, string> = {
  selected: '선택',
  clearSelection: '선택 해제',
  processing: '처리 중',
  succeeded: '성공',
  failedCount: '실패',
  failedIds: '실패한 항목',
  retryFailed: '실패만 다시',
  dismiss: '닫기',
  confirmMessage: '선택한 항목에 적용합니다. 계속할까요?',
  confirm: '확인',
  cancel: '취소',
  overLimit: '한 번에 처리할 수 있는 최대 건수를 넘었습니다',
}

export const bulkText: BulkText = (key) => MESSAGES[key]

/** 일괄 작업 화면 문구 */
export function useBulkText(): BulkText {
  return bulkText
}
