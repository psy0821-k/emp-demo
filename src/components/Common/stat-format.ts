export interface StatFormatOptions {
  /** 숫자 표기에 쓰는 언어(예: 'ko-KR') */
  locale: string
  /** true면 큰 수를 줄여 보인다(예: 123만, 1.2M) */
  compact?: boolean | undefined
}

const FALLBACK_LOCALE = 'ko-KR'

function createFormatter(locale: string, compact: boolean): Intl.NumberFormat {
  const options: Intl.NumberFormatOptions = compact ? { notation: 'compact' } : {}
  try {
    return new Intl.NumberFormat(locale, options)
  } catch {
    return new Intl.NumberFormat(FALLBACK_LOCALE, options)
  }
}

/**
 * 카드에 보일 값. 숫자는 언어 규칙에 맞게 서식을 넣고 문자열은 그대로 둔다.
 * 값이 없거나(undefined, 빈 문자열) 비정상 숫자(NaN, 무한대)면 undefined(값 없음)다. 0으로 바꾸지 않는다.
 */
export function formatStatValue(value: number | string | undefined, { locale, compact = false }: StatFormatOptions): string | undefined {
  if (value === undefined) return undefined
  if (typeof value === 'string') return value.trim() === '' ? undefined : value
  if (!Number.isFinite(value)) return undefined
  return createFormatter(locale, compact).format(value)
}
