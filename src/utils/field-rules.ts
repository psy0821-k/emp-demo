import { z } from 'zod'
import { formText } from '../locales/form-text'
import type { FormTextKey } from '../locales/form-text-keys'

interface Rules {
  label: string
  required?: boolean | undefined
}

interface RangeRules extends Rules {
  /** 글자 수 또는 숫자의 범위 */
  min?: number | undefined
  max?: number | undefined
}

interface TextRules extends RangeRules {
  format?: 'email' | 'url' | 'date' | 'datetime' | undefined
  /** 앞뒤 공백을 지우지 않는다(비밀번호) */
  keepSpaces?: boolean | undefined
}

/** 형식 이름은 문구 키와 같다 */
const FORMATS = {
  email: z.email(),
  // javascript: 같은 주소는 받지 않는다
  url: z.url({ protocol: /^https?$/ }),
  date: z.iso.date(),
  // 입력칸(datetime-local)이 주는 'YYYY-MM-DDTHH:mm'을 받는다
  datetime: z.iso.datetime({ local: true }),
} satisfies Partial<Record<FormTextKey, z.ZodType>>

/** 문제 문구가 있으면 라벨을 붙여 검증 문제로 만든다 */
function check<T>(label: string, find: (value: T) => string | undefined) {
  return (value: T, context: z.RefinementCtx) => {
    const message = find(value)
    if (message !== undefined) context.addIssue({ code: 'custom', message: `${label}: ${message}` })
  }
}

function findTextError(value: string, { required, min, max, format }: TextRules): string | undefined {
  if (value.trim() === '') return required ? formText('required') : undefined
  if (min !== undefined && value.length < min) return formText('minLength', { limit: min })
  if (max !== undefined && value.length > max) return formText('maxLength', { limit: max })
  if (format !== undefined && !FORMATS[format].safeParse(value).success) return formText(format)
  return undefined
}

export function textField(rules: TextRules) {
  return z
    .string()
    .transform((value) => (rules.keepSpaces ? value : value.trim()))
    .superRefine(check<string>(rules.label, (value) => findTextError(value, rules)))
}

function findNumberError(text: string, { required, min, max }: RangeRules): string | undefined {
  if (text === '') return required ? formText('required') : undefined
  const value = Number(text)
  if (!Number.isFinite(value)) return formText('number')
  if (min !== undefined && value < min) return formText('min', { limit: min })
  if (max !== undefined && value > max) return formText('max', { limit: max })
  return undefined
}

function numberText(rules: RangeRules) {
  return z
    .string()
    .transform((value) => value.trim())
    .superRefine(check<string>(rules.label, (value) => findNumberError(value, rules)))
}

/** 비워 두면 undefined가 된다 */
export function numberField(rules: RangeRules) {
  return numberText(rules).transform((value) => (value === '' ? undefined : Number(value)))
}

export function requiredNumberField(rules: RangeRules) {
  return numberText({ ...rules, required: true }).transform(Number)
}

export function checkedField({ label, required }: Rules) {
  return z.boolean().superRefine(check<boolean>(label, (value) => (required && !value ? formText('check') : undefined)))
}

export function choiceField({ label, required, values }: Rules & { values: string[] }) {
  return z.string().superRefine(
    check<string>(label, (value) => {
      if (value === '') return required ? formText('choose') : undefined
      return values.includes(value) ? undefined : formText('choose')
    }),
  )
}

interface MultiChoiceRules extends Rules {
  values: string[]
  /** 선택 개수의 범위 */
  min?: number | undefined
  max?: number | undefined
}

/** 여러 개를 고르는 칸. 정해진 값만 받는다 */
export function multiChoiceField({ label, required, values, min, max }: MultiChoiceRules) {
  return z.array(z.string()).superRefine(
    check<string[]>(label, (selected) => {
      if (selected.length === 0) return required ? formText('choose') : undefined
      if (selected.some((value) => !values.includes(value))) return formText('choose')
      if (min !== undefined && selected.length < min) return formText('minItems', { limit: min })
      if (max !== undefined && selected.length > max) return formText('maxItems', { limit: max })
      return undefined
    }),
  )
}

interface FileRules extends Rules {
  /** 허용 확장자(소문자, 점 없이) */
  accept: string[]
  /** 최대 크기(MB) */
  maxMb: number
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot < 0 ? '' : name.slice(dot + 1).toLowerCase()
}

/**
 * 파일 한 개. 확장자와 크기 검사는 사용자 편의를 위한 것이고 차단 수단이 아니다.
 * 서버가 내용(형식)과 크기를 다시 검사해야 한다.
 */
export function fileField({ label, required, accept, maxMb }: FileRules) {
  return z
    .custom<File | undefined>((value) => value === undefined || value instanceof File)
    .superRefine(
      check<File | undefined>(label, (file) => {
        if (file === undefined) return required ? formText('required') : undefined
        if (!accept.includes(extensionOf(file.name))) return formText('fileType', { limit: accept.join(', ') })
        if (file.size > maxMb * 1024 * 1024) return formText('fileSize', { limit: maxMb })
        return undefined
      }),
    )
}

interface ConditionRule {
  /** 필수가 되는 칸 */
  field: string
  label: string
  /** 조건이 되는 칸과 그 값(체크 칸은 'true' 또는 'false') */
  when: string
  value: string
}

function isEmpty(value: unknown): boolean {
  return value === undefined || value === '' || (Array.isArray(value) && value.length === 0)
}

/** 조건 칸이 정해진 값일 때 비어 있으면 그 칸에 필수 오류를 붙인다 */
export function requiredWhen(rules: ConditionRule[]) {
  return (values: Record<string, unknown>, context: z.RefinementCtx) => {
    for (const rule of rules) {
      const current = values[rule.when]
      const matched = typeof current === 'boolean' ? String(current) === rule.value : current === rule.value
      if (matched && isEmpty(values[rule.field])) {
        context.addIssue({ code: 'custom', path: [rule.field], message: `${rule.label}: ${formText('required')}` })
      }
    }
  }
}
