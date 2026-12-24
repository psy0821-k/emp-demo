import { SUPPLY_ROUTE } from '../configs/supply-config'
import { useCanEdit } from '../hooks/usePermission'
import { lazyPage } from './lazy-page'

const SupplyPage = lazyPage(() => import('../pages/Supply'), 'SupplyPage')

// 지급과 반려는 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function SupplyRoute() {
  return <SupplyPage canEdit={useCanEdit(SUPPLY_ROUTE)} />
}
