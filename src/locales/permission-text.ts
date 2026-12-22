import type { PermissionText, PermissionTextKey } from './permission-text-keys'

import ko from './ko/permission.json'
import en from './en/permission.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<PermissionTextKey>(ko, en)

export const permissionText: PermissionText = (key) => MESSAGES(key)

/** 권한 화면 문구 */
export function usePermissionText(): PermissionText {
  return permissionText
}
