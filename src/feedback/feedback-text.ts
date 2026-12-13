import type { FeedbackText, FeedbackTextKey } from './feedback-text-keys'

const MESSAGES: Record<FeedbackTextKey, string> = {
  confirm: '확인',
  cancel: '취소',
  close: '닫기',
  processing: '처리 중',
  failed: '처리하지 못했습니다. 다시 시도해 주세요.',
  success: '성공',
  error: '오류',
  info: '알림',
  warning: '주의',
}

export const feedbackText: FeedbackText = (key) => MESSAGES[key]

/** 알림, 확인 화면 문구 */
export function useFeedbackText(): FeedbackText {
  return feedbackText
}
