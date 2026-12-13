import { RegionSelect } from '../../region/region-select'
import type { AppFeature } from '../app-feature'

/** 헤더 오른쪽에 지역 선택을 놓는다 */
export const regionFeature: AppFeature = {
  name: '지역',
  HeaderActions: RegionSelect,
}
