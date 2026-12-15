import type { ItemTextKey } from '../../locales/item-text-keys'

/** 분류 이름의 글자 수 한계 */
export const CATEGORY_NAME_MAX = 30

/** 단위 이름의 글자 수 한계 */
export const UNIT_NAME_MAX = 10

const lengthOf = (text: string): number => Array.from(text).length

/** 분류, 단위 이름의 형식을 검사한다. 문제가 없으면 undefined. 서버 검증을 대신하지 않는다 */
export function validateName(name: string, limit: number): Extract<ItemTextKey, 'nameRequired' | 'nameTooLong'> | undefined {
  const trimmed = name.trim()
  if (trimmed === '') return 'nameRequired'
  return lengthOf(trimmed) > limit ? 'nameTooLong' : undefined
}
