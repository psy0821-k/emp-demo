import { z } from 'zod'
import { isValidBusinessNumber, normalizeBusinessNumber } from './business-number'
import { CUSTOMER_KEY, SUPPLIER_KEY } from '../types/partner-field-types'
import type { PartnerField } from '../types/partner-field-types'
import type { Partner, PartnerValues } from '../types/partner-types'
import { isChecked, readText } from '../types/partner-types'
import type { PartnerText } from '../locales/partner-text-keys'

const DEFAULT_MAX_LENGTH = 100
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const lengthOf = (text: string): number => Array.from(text).length

/**
 * 항목 하나의 값을 검사한다. 문제가 없으면 undefined, 있으면 화면에 보일 문구다.
 * 서버 검증을 대신하지 않는다.
 */
export function checkPartnerField(field: PartnerField, rawValue: string, text: PartnerText): string | undefined {
  const value = rawValue.trim()
  const label = field.label
  if (field.kind === 'checkbox') return undefined
  if (value === '') return field.required ? text('fieldRequired', { label }) : undefined
  if (field.kind === 'businessNumber') {
    const digits = normalizeBusinessNumber(value)
    return isValidBusinessNumber(digits) && digits === value.replace(/\D/g, '') ? undefined : text('businessNumberInvalid')
  }
  const limit = field.maxLength ?? DEFAULT_MAX_LENGTH
  if (lengthOf(value) > limit) return text('fieldTooLong', { label, limit })
  if (field.kind === 'email' && !EMAIL_PATTERN.test(value)) return text('fieldInvalid', { label })
  return undefined
}

/** 항목 정의에서 폼 검증 스키마를 만든다. 매입처와 매출처 중 하나는 체크해야 한다 */
export function buildPartnerSchema(fields: readonly PartnerField[], text: PartnerText) {
  const shape = Object.fromEntries(
    fields.map((field) => [
      field.key,
      z.string().superRefine((value, context) => {
        const message = checkPartnerField(field, value, text)
        if (message !== undefined) context.addIssue({ code: 'custom', message })
      }),
    ]),
  )
  return z
    .object(shape)
    .superRefine((values, context) => {
      if (!isChecked(values, SUPPLIER_KEY) && !isChecked(values, CUSTOMER_KEY)) {
        context.addIssue({ code: 'custom', path: [SUPPLIER_KEY], message: text('typeRequired') })
      }
    })
    .transform((values): PartnerValues => trimValues(fields, values))
}

/**
 * 서버로 보낼 값. 항목 정의에 있는 항목만 앞뒤 공백을 지워 담고, 사업자등록번호는 숫자만 남긴다.
 * 체크 항목은 'true' 또는 'false'로 맞춘다.
 */
export function trimValues(fields: readonly PartnerField[], values: Record<string, string | undefined>): PartnerValues {
  return Object.fromEntries(
    fields.map((field) => {
      const raw = (values[field.key] ?? '').trim()
      if (field.kind === 'checkbox') return [field.key, raw === 'true' ? 'true' : 'false']
      return [field.key, field.kind === 'businessNumber' ? normalizeBusinessNumber(raw) : raw]
    }),
  )
}

/** 서버 요청 본문. 체크 항목은 불리언으로 바꾼다 */
export function toRequestBody(
  fields: readonly PartnerField[],
  values: Record<string, string | undefined>,
): Record<string, string | boolean> {
  const trimmed = trimValues(fields, values)
  return Object.fromEntries(
    fields.map((field) => [field.key, field.kind === 'checkbox' ? trimmed[field.key] === 'true' : (trimmed[field.key] ?? '')]),
  )
}

/** 폼의 처음 값. 고칠 거래처가 없으면 비어 있고 체크 항목은 체크하지 않은 상태다 */
export function initialValues(fields: readonly PartnerField[], partner: Partner | null): PartnerValues {
  return Object.fromEntries(
    fields.map((field) => [field.key, partner === null ? (field.kind === 'checkbox' ? 'false' : '') : readText(partner, field.key)]),
  )
}
