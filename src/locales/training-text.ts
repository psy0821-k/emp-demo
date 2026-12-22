import type { TrainingText, TrainingTextKey } from './training-text-keys'

import ko from './ko/training.json'
import en from './en/training.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<TrainingTextKey>(ko, en)

export const trainingText: TrainingText = (key) => MESSAGES(key)

/** 교육 화면 문구 */
export function useTrainingText(): TrainingText {
  return trainingText
}
