import { translateLabel } from '../i18n/translate-label'
import { z } from 'zod'
import { isValidDate } from './employee-dates'
import type { EmployeeField } from '../types/employee-field-types'
import type { Employee, EmployeeValues } from '../types/employee-types'
import { readText } from '../types/employee-types'
import type { EmployeeText } from '../locales/employee-text-keys'

const DEFAULT_MAX_LENGTH = 100
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const lengthOf = (text: string): number => Array.from(text).length

/**
 * 항목 하나의 값을 검사한다. 문제가 없으면 undefined, 있으면 화면에 보일 문구다.
 * 서버 검증을 대신하지 않는다.
 */
export function checkEmployeeField(field: EmployeeField, rawValue: string, text: EmployeeText): string | undefined {
  const value = rawValue.trim()
  const label = translateLabel(field.label)
  if (value === '') {
    if (!field.required) return undefined
    return text(field.kind === 'select' || field.kind === 'date' ? 'fieldChoose' : 'fieldRequired', { label })
  }
  const limit = field.maxLength ?? DEFAULT_MAX_LENGTH
  if ((field.kind === 'text' || field.kind === 'email') && lengthOf(value) > limit) {
    return text('fieldTooLong', { label, limit })
  }
  if (field.kind === 'email' && !EMAIL_PATTERN.test(value)) return text('fieldInvalid', { label })
  if (field.kind === 'date' && !isValidDate(value)) return text('fieldInvalid', { label })
  if (field.kind === 'select' && field.options !== undefined && !field.options.some((option) => option.value === value)) {
    return text('fieldInvalid', { label })
  }
  return undefined
}

/** 항목 정의에서 폼 검증 스키마를 만든다 */
export function buildEmployeeSchema(fields: readonly EmployeeField[], text: EmployeeText) {
  const shape = Object.fromEntries(
    fields.map((field) => [
      field.key,
      z.string().superRefine((value, context) => {
        const message = checkEmployeeField(field, value, text)
        if (message !== undefined) context.addIssue({ code: 'custom', message })
      }),
    ]),
  )
  return z.object(shape).transform((values): EmployeeValues => trimValues(fields, values))
}

/** 서버로 보낼 값. 항목 정의에 있는 항목만 앞뒤 공백을 지워 담는다 */
export function trimValues(fields: readonly EmployeeField[], values: Record<string, string | undefined>): EmployeeValues {
  return Object.fromEntries(fields.map((field) => [field.key, (values[field.key] ?? '').trim()]))
}

/** 폼의 처음 값. 고칠 직원이 없으면 모두 비어 있다 */
export function initialValues(fields: readonly EmployeeField[], employee: Employee | null): EmployeeValues {
  return Object.fromEntries(fields.map((field) => [field.key, employee === null ? '' : readText(employee, field.key)]))
}
