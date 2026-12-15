import { z } from 'zod'
import type { ItemField } from '../types/item-field-types'
import type { Item, ItemValues } from '../types/item-types'
import { readText } from '../types/item-types'
import type { ItemText } from '../locales/item-text-keys'

const DEFAULT_MAX_LENGTH = 100
/** 단가의 최대 자릿수. 소수 단가가 필요하면 이 패턴과 서버 계약을 함께 바꾼다 */
export const PRICE_PATTERN = /^\d{1,12}$/

const lengthOf = (text: string): number => Array.from(text).length

/** 단가 입력의 쉼표를 지운 값. 천 단위 쉼표를 붙여 넣어도 받는다 */
export const stripPriceText = (raw: string): string => raw.trim().replace(/,/g, '')

/**
 * 항목 하나의 값을 검사한다. 문제가 없으면 undefined, 있으면 화면에 보일 문구다.
 * 서버 검증을 대신하지 않는다.
 */
export function checkItemField(field: ItemField, rawValue: string, text: ItemText): string | undefined {
  const label = field.label
  if (field.kind === 'checkbox') return undefined
  const value = field.kind === 'money' ? stripPriceText(rawValue) : rawValue.trim()
  if (value === '') {
    if (!field.required) return undefined
    return text(field.kind === 'select' ? 'fieldChoose' : 'fieldRequired', { label })
  }
  if (field.kind === 'money') return PRICE_PATTERN.test(value) ? undefined : text('priceInvalid', { label })
  if (field.kind === 'select') {
    return field.options !== undefined && !field.options.some((option) => option.value === value)
      ? text('fieldInvalid', { label })
      : undefined
  }
  return lengthOf(value) > (field.maxLength ?? DEFAULT_MAX_LENGTH)
    ? text('fieldTooLong', { label, limit: field.maxLength ?? DEFAULT_MAX_LENGTH })
    : undefined
}

/** 항목 정의에서 폼 검증 스키마를 만든다 */
export function buildItemSchema(fields: readonly ItemField[], text: ItemText) {
  const shape = Object.fromEntries(
    fields.map((field) => [
      field.key,
      z.string().superRefine((value, context) => {
        const message = checkItemField(field, value, text)
        if (message !== undefined) context.addIssue({ code: 'custom', message })
      }),
    ]),
  )
  return z.object(shape).transform((values): ItemValues => trimValues(fields, values))
}

/** 서버로 보낼 값. 항목 정의에 있는 항목만 앞뒤 공백을 지우고 단가는 쉼표를 지우며 체크는 'true' 또는 'false'로 맞춘다 */
export function trimValues(fields: readonly ItemField[], values: Record<string, string | undefined>): ItemValues {
  return Object.fromEntries(
    fields.map((field) => {
      const raw = values[field.key] ?? ''
      if (field.kind === 'checkbox') return [field.key, raw.trim() === 'true' ? 'true' : 'false']
      return [field.key, field.kind === 'money' ? stripPriceText(raw) : raw.trim()]
    }),
  )
}

/** 서버 요청 본문. 체크 항목은 불리언, 단가는 숫자로 바꾼다 */
export function toRequestBody(
  fields: readonly ItemField[],
  values: Record<string, string | undefined>,
): Record<string, string | boolean | number> {
  const trimmed = trimValues(fields, values)
  return Object.fromEntries(
    fields.map((field) => {
      const value = trimmed[field.key] ?? ''
      if (field.kind === 'checkbox') return [field.key, value === 'true']
      if (field.kind === 'money') return [field.key, Number(value)]
      return [field.key, value]
    }),
  )
}

/** 폼의 처음 값. 새 품목은 비어 있고 단가는 0, 재고 관리는 체크한 상태다 */
export function initialValues(fields: readonly ItemField[], item: Item | null): ItemValues {
  return Object.fromEntries(
    fields.map((field) => {
      if (item !== null) return [field.key, readText(item, field.key)]
      if (field.kind === 'checkbox') return [field.key, 'true']
      return [field.key, field.kind === 'money' ? '0' : '']
    }),
  )
}
