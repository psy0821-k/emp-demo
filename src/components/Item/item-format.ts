import { getLocale } from '../../i18n/locale'
import type { ItemField } from '../../types/item-field-types'
import type { ItemText } from '../../locales/item-text-keys'
import { displayText, readText } from '../../types/item-types'
import type { Item } from '../../types/item-types'

/** 단가를 천 단위 쉼표로 보인다. 숫자가 아니면 빈 글자다 */
export function formatPrice(value: string): string {
  if (!/^\d+$/.test(value)) return ''
  return new Intl.NumberFormat(getLocale()).format(Number(value))
}

/** 표, 상세, CSV에 보일 값. 체크 항목은 예, 아니오이고 단가는 쉼표를 넣으며 선택 항목은 보이는 이름(표시용 이름이 있으면 그것)이다 */
export function fieldText(item: Item, field: ItemField, text: ItemText): string {
  if (field.kind === 'checkbox') return readText(item, field.key) === 'true' ? text('yes') : text('no')
  if (field.kind === 'money') return formatPrice(readText(item, field.key))
  // 고정 선택지(유형 등)는 서버 값 대신 보이는 이름으로 보인다. 모르는 값은 그대로 보인다
  const option = field.options?.find((candidate) => candidate.value === readText(item, field.key))
  if (option !== undefined) return option.label
  return displayText(item, field)
}
