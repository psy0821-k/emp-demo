import type { RegionId } from './regions'

export interface RegionSettings {
  /** domestic: 브라우저 설정대로, single: homeRegion 하나, multi: 사용자가 보는 나라를 고른다 */
  mode: 'domestic' | 'single' | 'multi'
  /** 회사(본사)의 나라. 금액 통화는 항상 이 나라를 따른다 */
  homeRegion: RegionId
  /** multi에서 지사가 있는 나라. 비어 있으면 모든 나라를 고를 수 있다 */
  branchRegions?: RegionId[]
}

export const REGION_SETTINGS: RegionSettings = { mode: 'multi', homeRegion: 'KR', branchRegions: ['US'] }
