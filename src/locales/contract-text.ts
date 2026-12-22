import type { ContractText, ContractTextKey } from './contract-text-keys'

import ko from './ko/contract.json'
import en from './en/contract.json'
import { createMessages } from '../i18n/create-messages'

const MESSAGES = createMessages<ContractTextKey>(ko, en)

export const contractText: ContractText = (key) => MESSAGES(key)

/** 계약 관리 화면 문구 */
export function useContractText(): ContractText {
  return contractText
}
