import type { ApprovalText, ApprovalTextKey } from './approval-text-keys'

import ko from './ko/approval.json'
import en from './en/approval.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<ApprovalTextKey>(ko, en)

export const approvalText: ApprovalText = (key) => MESSAGES(key)

/** 결재 화면 문구 */
export function useApprovalText(): ApprovalText {
  return approvalText
}
