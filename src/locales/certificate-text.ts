import type { CertificateText, CertificateTextKey } from './certificate-text-keys'

import ko from './ko/certificate.json'
import en from './en/certificate.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<CertificateTextKey>(ko, en)

export const certificateText: CertificateText = (key) => MESSAGES(key)

/** 증명서 화면 문구 */
export function useCertificateText(): CertificateText {
  return certificateText
}
