import type { HomeCardsText, HomeCardsTextKey } from './home-cards-text-keys'

import ko from '../../locales/ko/home-cards.json'
import en from '../../locales/en/home-cards.json'
import { createMessages } from '../../i18n/create-messages'

const MESSAGES = createMessages<HomeCardsTextKey>(ko, en)

export const homeCardsText: HomeCardsText = (key) => MESSAGES(key)

/** 대시보드 화면 문구 */
export function useHomeCardsText(): HomeCardsText {
  return homeCardsText
}
