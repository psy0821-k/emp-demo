import { TRANSLATION_KINDS, TRANSLATION_TEXT_MAX } from '../../configs/translation-config'
import type { TranslationKind } from '../../configs/translation-config'
import type { TranslationEntry, TranslationInput } from '../../types/translation-types'
import { isRecord, text } from './mock-values'

const isKind = (value: unknown): value is TranslationKind => TRANSLATION_KINDS.some((kind) => kind === value)

/** 요청 본문에서 번역 입력을 읽는다. 값이 이상하면 필드별 오류를 돌려준다 */
export function readTranslationInput(
  body: unknown,
): { ok: true; input: TranslationInput } | { ok: false; fieldErrors: Record<string, string> } {
  const source = isRecord(body) ? body : {}
  const ko = text(source['ko'])
  const en = text(source['en'])
  const fieldErrors: Record<string, string> = {}
  if (!isKind(source['kind'])) fieldErrors['kind'] = '종류를 확인해 주세요.'
  if (ko === '' || ko.length > TRANSLATION_TEXT_MAX) fieldErrors['ko'] = '한국어 이름을 확인해 주세요.'
  if (en === '' || en.length > TRANSLATION_TEXT_MAX) fieldErrors['en'] = '영어 이름을 확인해 주세요.'
  if (Object.keys(fieldErrors).length > 0 || !isKind(source['kind'])) return { ok: false, fieldErrors }
  return { ok: true, input: { kind: source['kind'], ko, en } }
}

/** 종류와 검색어로 거른다. 검색어는 한국어와 영어 이름에서 찾는다 */
export function searchTranslations(entries: readonly TranslationEntry[], kind: string, keyword: string): TranslationEntry[] {
  const lowered = keyword.trim().toLowerCase()
  return entries.filter(
    (entry) =>
      (kind === '' || entry.kind === kind) &&
      (lowered === '' || entry.ko.toLowerCase().includes(lowered) || entry.en.toLowerCase().includes(lowered)),
  )
}

/** 같은 종류에 같은 한국어 이름이 이미 있는지(수정 중인 항목은 제외) */
export const hasDuplicate = (entries: readonly TranslationEntry[], input: TranslationInput, exceptId?: string): boolean =>
  entries.some((entry) => entry.id !== exceptId && entry.kind === input.kind && entry.ko === input.ko)
