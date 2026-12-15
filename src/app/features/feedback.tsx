import type { AppFeature } from '../app-feature'
import { FeedbackProvider } from '../../components/Feedback'

/** 어느 화면에서나 toast, confirm 함수를 부를 수 있게 한다 */
export const feedbackFeature: AppFeature = {
  name: '알림, 확인',
  Provider: FeedbackProvider,
}
