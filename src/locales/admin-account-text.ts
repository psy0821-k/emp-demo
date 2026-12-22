import type { AdminAccountText, AdminAccountTextKey } from './admin-account-text-keys'

import ko from './ko/admin-account.json'
import en from './en/admin-account.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<AdminAccountTextKey>(ko, en)

export const adminAccountText: AdminAccountText = (key) => MESSAGES(key)

/** 관리자 계정 화면 문구 */
export function useAdminAccountText(): AdminAccountText {
  return adminAccountText
}
