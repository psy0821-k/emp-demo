import { fail } from './md-types'
import type { MdFailure } from './md-types'

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

/** 경로에 들어온 id가 허용한 형식인지 */
export const isValidId = (value: string): boolean => ID_PATTERN.test(value)

export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

/** 한 쪽 최대 크기. CSV 내려받기가 500건씩 요청한다 */
export const MAX_PAGE_SIZE = 500

const readPositiveInteger = (raw: string | null, fallback: number): number | undefined => {
  if (raw === null || raw === '') return fallback
  return /^\d{1,6}$/.test(raw) && Number(raw) > 0 ? Number(raw) : undefined
}

/** page, size를 읽는다. 정수가 아니거나 size가 상한을 넘으면 undefined(400으로 거절한다) */
export function readPaging(params: URLSearchParams): { page: number; size: number } | undefined {
  const page = readPositiveInteger(params.get('page'), 1)
  const size = readPositiveInteger(params.get('size'), 20)
  return page === undefined || size === undefined || size > MAX_PAGE_SIZE ? undefined : { page, size }
}

/** 범위를 넘은 page는 빈 목록과 정확한 총 건수를 돌려준다 */
export function paginate<T>(rows: readonly T[], page: number, size: number): { items: T[]; totalCount: number } {
  return { items: rows.slice((page - 1) * size, page * size), totalCount: rows.length }
}

/** 최근 등록순(배열의 뒤쪽이 최근) */
export const newestFirst = <T>(rows: readonly T[]): T[] => [...rows].reverse()

export const trimmed = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

export const lengthOf = (text: string): number => Array.from(text).length

/** 검색어(앞뒤 공백 제거, 소문자). 대소문자 없이 포함 여부를 본다 */
export const keywordOf = (params: URLSearchParams): string => (params.get('q') ?? '').trim().toLowerCase()

export const includesText = (source: string, keyword: string): boolean => source.toLowerCase().includes(keyword)

/** `active` 쿼리를 읽는다. 없으면 전체, true 또는 false가 아니면 undefined(400) */
export function readActiveQuery(params: URLSearchParams): boolean | null | undefined {
  const raw = params.get('active')
  if (raw === null) return null
  return raw === 'true' ? true : raw === 'false' ? false : undefined
}

export interface SortSpec {
  key: string
  dir: 'asc' | 'desc'
}

/**
 * `sort`, `dir` 쿼리를 읽는다. 없으면 null(기본 순서), 허용한 열이 아니거나 방향이 asc, desc가 아니면 undefined(400).
 * 허용 목록은 화면의 정렬 가능한 열과 같아야 한다.
 */
export function readSortQuery(params: URLSearchParams, allowedKeys: readonly string[]): SortSpec | null | undefined {
  const key = params.get('sort')
  if (key === null) return params.has('dir') ? undefined : null
  const dir = params.get('dir') ?? 'asc'
  return allowedKeys.includes(key) && (dir === 'asc' || dir === 'desc') ? { key, dir } : undefined
}

/** 정렬한 새 배열. 숫자는 크기로, 글자는 한국어 순서로 비교하고 같으면 들어온 순서를 지킨다 */
export function sortRows<T>(rows: readonly T[], spec: SortSpec | null, valueOf: (row: T, key: string) => string | number): T[] {
  if (spec === null) return [...rows]
  const sign = spec.dir === 'asc' ? 1 : -1
  return [...rows].sort((left, right) => {
    const a = valueOf(left, spec.key)
    const b = valueOf(right, spec.key)
    const order = typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b), 'ko')
    return order * sign
  })
}

/** 이 기기의 날짜(YYYY-MM-DD). 실제 서버라면 서버의 날짜가 기준이다 */
export function todayText(now: Date = new Date()): string {
  return `${String(now.getFullYear()).padStart(4, '0')}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

/** 실제 달력에 있는 YYYY-MM-DD인지 */
export function isValidDateText(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (match === null) return false
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

export const badQuery = (): MdFailure => fail(400, '요청 조건을 확인해 주세요.')

/** 입력 오류를 모아 400으로 답한다. 오류가 없으면 undefined */
export function validationFailure(errors: Record<string, string>): MdFailure | undefined {
  return Object.keys(errors).length === 0 ? undefined : fail(400, '입력을 확인해 주세요.', errors)
}

/** 사업자등록번호 9자리 뒤에 붙는 검증 숫자 */
function checkDigitOf(base: string): number {
  const weights = [1, 3, 7, 1, 3, 7, 1, 3, 5]
  const numbers = [...base].map(Number)
  const weighted = weights.reduce((sum, weight, index) => sum + (numbers[index] ?? 0) * weight, 0)
  const sum = weighted + Math.floor(((numbers[8] ?? 0) * 5) / 10)
  return (10 - (sum % 10)) % 10
}

/** 9자리에 검증 숫자를 붙여 10자리를 만든다(예시 데이터용) */
export const makeBusinessNumber = (base: string): string => `${base}${checkDigitOf(base)}`

/** 10자리 숫자와 검증 숫자가 맞는지. 실제 등록 여부는 확인하지 않는다 */
export const isValidBusinessNumber = (digits: string): boolean => /^\d{10}$/.test(digits) && makeBusinessNumber(digits.slice(0, 9)) === digits
