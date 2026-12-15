import { RegionSelect } from '../components/Region'
import type { AppFeature } from './feature-types'

/** 헤더 오른쪽에 지역 선택을 놓는다 */
export const regionFeature: AppFeature = {
  name: '지역',
  HeaderActions: RegionSelect,
}
