import { SUPPLY_ROUTE } from '../../configs/supply-config'
import { SupplyPage } from '../../pages/Supply'
import { useCanEdit } from '../../hooks/useCanEdit'

// 지급과 반려는 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function SupplyRoute() {
  return <SupplyPage canEdit={useCanEdit(SUPPLY_ROUTE)} />
}
