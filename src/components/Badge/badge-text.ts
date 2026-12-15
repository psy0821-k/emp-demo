import type { BadgeText, BadgeTextKey } from './badge-text-keys'

const MESSAGES: Record<BadgeTextKey, string> = {
  increase: '증가',
  decrease: '감소',
  unchanged: '변화 없음',
}

export const badgeText: BadgeText = (key) => MESSAGES[key]

/** 증감 표시 화면 문구 */
export function useBadgeText(): BadgeText {
  return badgeText
}
