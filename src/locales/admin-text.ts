import type { AdminText, AdminTextKey } from './admin-text-keys'

import ko from './ko/admin.json'
import en from './en/admin.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<AdminTextKey>(ko, en)

export const adminText: AdminText = (key) => MESSAGES(key)

/** 관리자 화면 틀 화면 문구 */
export function useAdminText(): AdminText {
  return adminText
}
