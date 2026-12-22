import type { FeedbackText, FeedbackTextKey } from './feedback-text-keys'

import ko from '../../locales/ko/feedback.json'
import en from '../../locales/en/feedback.json'
import { createMessages } from '../../i18n/create-messages'

const MESSAGES = createMessages<FeedbackTextKey>(ko, en)

export const feedbackText: FeedbackText = (key) => MESSAGES(key)

/** 알림, 확인 화면 문구 */
export function useFeedbackText(): FeedbackText {
  return feedbackText
}
