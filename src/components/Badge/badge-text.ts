import type { BadgeText, BadgeTextKey } from './badge-text-keys'

import ko from '../../locales/ko/badge.json'
import en from '../../locales/en/badge.json'
import { createMessages } from '../../i18n/create-messages'

const MESSAGES = createMessages<BadgeTextKey>(ko, en)

export const badgeText: BadgeText = (key) => MESSAGES(key)

/** 증감 표시 화면 문구 */
export function useBadgeText(): BadgeText {
  return badgeText
}
