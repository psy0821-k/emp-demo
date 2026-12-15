import { APP_FEATURES } from '../../features'

/** 권한 기능의 이름. 자기 자신이 등록한 경로는 "다른 기능의 경로"에서 뺀다 */
const PERMISSION_FEATURE_NAME = '권한'

const others = () => APP_FEATURES.filter((feature) => feature.name !== PERMISSION_FEATURE_NAME)

/** 다른 기능이 실제 화면으로 가진 경로. 같은 경로의 자리 표시 화면은 만들지 않는다 */
export const routePathsOfOtherFeatures = (): Set<string> =>
  new Set(others().flatMap((feature) => (feature.routes ?? []).map((route) => route.path)))

/** 다른 기능이 이미 메뉴에 올린 경로. 같은 경로를 두 번 올리지 않는다 */
export const menuPathsOfOtherFeatures = (): Set<string> =>
  new Set(others().flatMap((feature) => (feature.menu ?? []).map((item) => item.path)))
