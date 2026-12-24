import { CONTRACT_ROUTES } from '../configs/contract-config'
import { useCanEdit } from '../hooks/usePermission'
import { lazyPage } from './lazy-page'

const ContractPage = lazyPage(() => import('../pages/ContractList'), 'ContractPage')
const ContractDetailPage = lazyPage(() => import('../pages/ContractDetail'), 'ContractDetailPage')

// 변경 버튼은 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function ContractRoute() {
  return <ContractPage canEdit={useCanEdit(CONTRACT_ROUTES.list)} />
}

export function ContractDetailRoute() {
  return <ContractDetailPage canEdit={useCanEdit(CONTRACT_ROUTES.list)} />
}
