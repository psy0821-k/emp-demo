export type RegionId = 'KR' | 'US' | 'JP' | 'CN' | 'VN' | 'DE'

export interface Region {
  /** 그 나라 말로 적은 이름 */
  name: string
  locale: string
  /** 나라의 대표 시간대. 다른 지역을 쓰면 여기를 바꾼다 */
  timeZone: string
  currency: string
}

/** 나라를 추가하려면 RegionId와 여기에 한 줄씩 더한다 */
export const REGIONS: Record<RegionId, Region> = {
  KR: { name: '한국', locale: 'ko-KR', timeZone: 'Asia/Seoul', currency: 'KRW' },
  US: { name: 'United States', locale: 'en-US', timeZone: 'America/New_York', currency: 'USD' },
  JP: { name: '日本', locale: 'ja-JP', timeZone: 'Asia/Tokyo', currency: 'JPY' },
  CN: { name: '中国', locale: 'zh-CN', timeZone: 'Asia/Shanghai', currency: 'CNY' },
  VN: { name: 'Việt Nam', locale: 'vi-VN', timeZone: 'Asia/Ho_Chi_Minh', currency: 'VND' },
  DE: { name: 'Deutschland', locale: 'de-DE', timeZone: 'Europe/Berlin', currency: 'EUR' },
}
