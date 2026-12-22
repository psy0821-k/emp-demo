import type { AuditLogText, AuditLogTextKey } from './audit-log-text-keys'

import ko from './ko/audit-log.json'
import en from './en/audit-log.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<AuditLogTextKey>(ko, en)

export const auditLogText: AuditLogText = (key) => MESSAGES(key)

/** 감사 로그 화면 문구 */
export function useAuditLogText(): AuditLogText {
  return auditLogText
}
