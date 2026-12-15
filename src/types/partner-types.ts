import { z } from 'zod'
import type { PartnerField } from '../partner/partner-fields'

/**
 * 서버가 주는 거래처 한 곳. 서버가 정하는 값(코드, 사용 여부)은 검증하고,
 * 항목 정의(`partner-fields.ts`)에 더한 항목은 같은 이름으로 그대로 받는다.
 */
export const partnerSchema = z.looseObject({
  id: z.string(),
  partnerCode: z.string(),
  active: z.boolean(),
})

export type Partner = z.infer<typeof partnerSchema>

/** 목록 응답. `totalCount`는 조건에 맞는 전체 거래처 수다 */
export const partnerPageSchema = z.object({
  items: z.array(partnerSchema),
  totalCount: z.number().int().nonnegative(),
})

/** 등록, 수정 폼의 값. 항목 정의의 `key`마다 문자열 하나다(체크는 'true' 또는 'false') */
export type PartnerValues = Record<string, string>

/** 응답의 항목 값을 폼과 화면에 쓸 글자로 바꾼다. 불리언은 'true' 또는 'false', 그 밖의 값은 빈 글자다 */
export function readText(partner: Partner, key: string): string {
  const value = partner[key]
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  return ''
}

/** 체크 항목이 체크됐는지 */
export function isChecked(values: Record<string, string | undefined>, key: string): boolean {
  return values[key] === 'true'
}

/** 항목 정의가 체크 항목인지 */
export const isCheckboxField = (field: PartnerField): boolean => field.kind === 'checkbox'
