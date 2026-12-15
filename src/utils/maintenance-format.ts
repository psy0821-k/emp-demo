const FALLBACK_LOCALE = 'ko-KR'

const OPTIONS: Intl.DateTimeFormatOptions = { dateStyle: 'long', timeStyle: 'short' }

function createFormatter(locale: string): Intl.DateTimeFormat {
  try {
    return new Intl.DateTimeFormat(locale, OPTIONS)
  } catch {
    return new Intl.DateTimeFormat(FALLBACK_LOCALE, OPTIONS)
  }
}

/** 점검 예상 종료 시각 문구. 없거나 무효한 값이면 undefined(화면에 보이지 않는다) */
export function formatMaintenanceEnd(value: Date | number | string | undefined, locale: string): string | undefined {
  if (value === undefined) return undefined
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : createFormatter(locale).format(date)
}
