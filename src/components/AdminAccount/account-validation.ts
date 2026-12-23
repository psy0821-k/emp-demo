import type { AdminAccountTextKey } from '../../locales/admin-account-text-keys'
import type { Account, AccountInput } from '../../types/admin-account-types'

export const NAME_MAX_LENGTH = 50
export const EMAIL_MAX_LENGTH = 254

export type AccountField = 'loginId' | 'name' | 'email' | 'roleId'

/** 폼의 값(모두 글자) */
export type AccountFormValues = Record<AccountField | 'employeeId', string>

const LOGIN_ID_PATTERN = /^[a-z][a-z0-9._-]{3,29}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const lengthOf = (text: string): number => Array.from(text).length

/** 입력을 정리하고 검사한다. 아이디는 등록할 때만 검사한다. 서버 검증을 대신하지 않는다 */
export function validateAccount(raw: AccountFormValues, isNew: boolean) {
  const values: AccountInput = {
    loginId: raw.loginId.trim(),
    name: raw.name.trim(),
    email: raw.email.trim(),
    roleId: raw.roleId,
    employeeId: raw.employeeId,
  }
  const errors: Partial<Record<AccountField, AdminAccountTextKey>> = {}

  if (isNew && !LOGIN_ID_PATTERN.test(values.loginId)) errors.loginId = 'loginIdInvalid'
  if (values.name === '') errors.name = 'nameRequired'
  else if (lengthOf(values.name) > NAME_MAX_LENGTH) errors.name = 'nameTooLong'
  if (values.email === '') errors.email = 'emailRequired'
  else if (!EMAIL_PATTERN.test(values.email) || values.email.length > EMAIL_MAX_LENGTH) errors.email = 'emailInvalid'
  if (values.roleId === '') errors.roleId = 'roleRequired'

  return { values, errors }
}

/** 폼의 처음 값 */
export function toAccountFormValues(account: Account | null): AccountFormValues {
  return {
    loginId: account?.loginId ?? '',
    name: account?.name ?? '',
    email: account?.email ?? '',
    roleId: account?.role.id ?? '',
    employeeId: account?.employeeId ?? '',
  }
}
