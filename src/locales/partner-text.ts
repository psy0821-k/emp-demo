import type { PartnerText, PartnerTextKey, PartnerTextValues } from './partner-text-keys'

import ko from './ko/partner.json'
import en from './en/partner.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<PartnerTextKey>(ko, en)

/** 문구 안의 `{label}`, `{limit}` 자리를 채운다 */
function fill(message: string, values: PartnerTextValues | undefined): string {
  if (values === undefined) return message
  return message
    .replace('{label}', values.label ?? '')
    .replace('{limit}', values.limit === undefined ? '' : String(values.limit))
    .replace('{row}', values.row === undefined ? '' : String(values.row))
    .replace('{count}', values.count === undefined ? '' : String(values.count))
    .replace('{message}', values.message ?? '')
}

export const partnerText: PartnerText = (key, values) => fill(MESSAGES(key, values?.count), values)

/** 거래처 화면 문구 */
export function usePartnerText(): PartnerText {
  return partnerText
}
