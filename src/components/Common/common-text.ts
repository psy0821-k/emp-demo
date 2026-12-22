import type { CommonText, CommonTextKey } from './common-text-keys'

import ko from '../../locales/ko/common.json'
import en from '../../locales/en/common.json'
import { createMessages } from '../../i18n/create-messages'

const MESSAGES = createMessages<CommonTextKey>(ko, en)

export const commonText: CommonText = (key) => MESSAGES(key)

/** 요약 카드 화면 문구 */
export function useCommonText(): CommonText {
  return commonText
}
