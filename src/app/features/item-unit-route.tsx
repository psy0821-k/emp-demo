import { UnitPage } from '../../pages/ItemUnit'
import { useCanEdit } from '../../hooks/useCanEdit'

/** 단위 관리 화면 경로. 권한 모듈과 함께면 이 경로를 권한 페이지로 등록한다 */
export const UNITS_ROUTE = '/units'

export function UnitRoute() {
  return <UnitPage canEdit={useCanEdit(UNITS_ROUTE)} />
}
