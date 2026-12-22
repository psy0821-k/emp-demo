import { REGION_SETTINGS } from '../configs/region-settings'
import type { RegionSettings } from '../configs/region-settings'
import { REGIONS } from '../configs/regions'
import type { RegionId } from '../configs/regions'
import { getLocale } from '../i18n/locale'

import { REGION_STORAGE_KEY } from '../configs/storage-keys'
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

function isRegionId(value: string | null): value is RegionId {
  return value !== null && Object.hasOwn(REGIONS, value)
}

function readStoredRegion(): string | null {
  try {
    return window.localStorage.getItem(REGION_STORAGE_KEY)
  } catch {
    // 저장소를 쓸 수 없으면 본사 나라로 보여 준다
    return null
  }
}

/** 사용자가 고를 수 있는 나라. 본사를 맨 앞에 둔다 */
export function selectableRegions({ homeRegion, branchRegions = [] }: RegionSettings): RegionId[] {
  const others = branchRegions.length > 0 ? branchRegions : (Object.keys(REGIONS) as RegionId[])
  return [...new Set([homeRegion, ...others])]
}

/** 시각을 어느 나라 기준으로 보여 줄지 */
export function viewRegionOf(settings: RegionSettings, stored: string | null): RegionId {
  const isSelectable = settings.mode === 'multi' && isRegionId(stored) && selectableRegions(settings).includes(stored)
  return isSelectable ? stored : settings.homeRegion
}

export function currentRegion(settings: RegionSettings = REGION_SETTINGS): RegionId {
  return viewRegionOf(settings, settings.mode === 'multi' ? readStoredRegion() : null)
}

/** 금액. 환율 환산을 하지 않으므로 통화는 항상 본사 나라의 것이다 */
export function formatAmount(amount: number, settings: RegionSettings = REGION_SETTINGS): string {
  if (settings.mode === 'domestic') return new Intl.NumberFormat(getLocale()).format(amount)
  // 숫자 모양은 화면 언어를, 통화는 본사 나라를 따른다
  return new Intl.NumberFormat(getLocale(), { style: 'currency', currency: REGIONS[settings.homeRegion].currency }).format(amount)
}

/** 날짜와 시각. 날짜만 있는 값은 시간대 때문에 하루가 밀리지 않도록 그대로 둔다 */
export function formatTime(
  value: string,
  locale: string = getLocale(),
  options?: Intl.DateTimeFormatOptions,
  settings: RegionSettings = REGION_SETTINGS,
): string {
  if (settings.mode === 'domestic') return new Date(value).toLocaleString(locale, options)
  if (DATE_ONLY.test(value)) return value
  const region = REGIONS[currentRegion(settings)]
  return new Date(value).toLocaleString(locale, { ...options, timeZone: region.timeZone })
}

/** 시각이 있는 값에서 날짜만 보여 준다 */
export function formatDay(value: string, locale: string = getLocale(), settings: RegionSettings = REGION_SETTINGS): string {
  if (Number.isNaN(new Date(value).getTime())) return value
  if (settings.mode === 'domestic') return new Date(value).toLocaleDateString(locale)
  // 날짜만 있는 값은 시간대로 옮기지 않고 그 날짜를 화면 언어 모양으로만 보인다
  if (DATE_ONLY.test(value)) return new Date(`${value}T00:00:00Z`).toLocaleDateString(locale, { timeZone: 'UTC' })
  const region = REGIONS[currentRegion(settings)]
  return new Date(value).toLocaleDateString(locale, { timeZone: region.timeZone })
}
