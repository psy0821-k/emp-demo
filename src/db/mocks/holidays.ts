import { bypass } from 'msw'

/** 공휴일 공개 API(Nager.Date, 키 없음). 주소가 바뀌면 여기만 고친다 */
const HOLIDAY_API_URL = 'https://date.nager.at/api/v3/PublicHolidays'
const COUNTRY = 'KR'
const TIMEOUT_MS = 3000
const STORAGE_KEY = 'emp-mock-holidays'

/** 연도 → (날짜 → 공휴일 이름) */
type HolidayCache = Record<string, Record<string, string>>

function readCache(): HolidayCache {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '{}')
    return typeof raw === 'object' && raw !== null ? (raw as HolidayCache) : {}
  } catch {
    return {}
  }
}

/** API 응답에서 날짜와 이름만 읽는다. 모양이 다른 항목은 버린다 */
export function parseHolidays(raw: unknown): Record<string, string> {
  if (!Array.isArray(raw)) return {}
  return Object.fromEntries(
    raw.flatMap((item: unknown) => {
      if (typeof item !== 'object' || item === null) return []
      const { date, localName } = item as { date?: unknown; localName?: unknown }
      return typeof date === 'string' && typeof localName === 'string' ? [[date, localName]] : []
    }),
  )
}

/** 저장해 둔 모든 연도의 공휴일 */
export function cachedHolidays(): Record<string, string> {
  return Object.assign({}, ...Object.values(readCache())) as Record<string, string>
}

/** 아직 없는 연도의 공휴일을 받아 저장한다. 받지 못하면 공휴일 없이 동작하고 다음에 다시 시도한다 */
export async function ensureHolidays(years: readonly string[]): Promise<void> {
  for (const year of new Set(years)) {
    if (readCache()[year] !== undefined) continue
    try {
      const response = await fetch(bypass(`${HOLIDAY_API_URL}/${encodeURIComponent(year)}/${COUNTRY}`), {
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (!response.ok) continue
      const holidays = parseHolidays(await response.json())
      if (Object.keys(holidays).length > 0) window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...readCache(), [year]: holidays }))
    } catch {
      // 연결할 수 없으면 건너뛴다
    }
  }
}
