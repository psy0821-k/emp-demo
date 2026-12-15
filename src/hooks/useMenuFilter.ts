import { APP_FEATURES } from '../app/features'

const allowAll = () => true
const useAllowAll = () => allowAll

/** 메뉴 항목을 보일지 판단하는 함수를 돌려준다. 연결한 기능이 없으면 모두 보인다 */
export const useMenuFilter: () => (path: string) => boolean =
  APP_FEATURES.find((feature) => feature.useMenuFilter !== undefined)?.useMenuFilter ?? useAllowAll
