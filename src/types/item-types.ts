import { z } from 'zod'
import type { ItemField } from '../item/item-fields'

/**
 * 서버가 주는 품목 한 건. 서버가 정하는 값(코드, 사용 여부)은 검증하고,
 * 항목 정의(`item-fields.ts`)에 더한 항목은 같은 이름으로 그대로 받는다.
 */
export const itemSchema = z.looseObject({
  id: z.string(),
  itemCode: z.string(),
  active: z.boolean(),
})

export type Item = z.infer<typeof itemSchema>

/** 목록 응답. `totalCount`는 조건에 맞는 전체 품목 수다 */
export const itemPageSchema = z.object({
  items: z.array(itemSchema),
  totalCount: z.number().int().nonnegative(),
})

/** 등록, 수정 폼의 값. 항목 정의의 `key`마다 문자열 하나다(체크는 'true' 또는 'false', 단가는 숫자 글자) */
export type ItemValues = Record<string, string>

/** 응답의 항목 값을 폼과 화면에 쓸 글자로 바꾼다. 불리언은 'true' 또는 'false', 그 밖의 값은 빈 글자다 */
export function readText(item: Item, key: string): string {
  const value = item[key]
  if (typeof value === 'string') return value
  if (typeof value === 'number') return String(value)
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  return ''
}

/** 표와 상세에 보일 값. `displayKey`가 있으면 그 값을 우선하고 없거나 비어 있으면 원래 값을 쓴다 */
export function displayText(item: Item, field: ItemField): string {
  const shown = field.displayKey === undefined ? '' : readText(item, field.displayKey)
  return shown === '' ? readText(item, field.key) : shown
}
