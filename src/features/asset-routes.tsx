import { ASSET_ROUTES } from '../configs/asset-config'
import { useCanEdit } from '../hooks/usePermission'
import { lazyPage } from './lazy-page'

const AssetAuditPage = lazyPage(() => import('../pages/AssetAudit'), 'AssetAuditPage')
const AssetDetailPage = lazyPage(() => import('../pages/AssetDetail'), 'AssetDetailPage')
const AssetListPage = lazyPage(() => import('../pages/AssetList'), 'AssetListPage')

// 등록, 수정, 실사는 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function AssetListRoute() {
  return <AssetListPage canEdit={useCanEdit(ASSET_ROUTES.list)} />
}

export function AssetDetailRoute() {
  return <AssetDetailPage canEdit={useCanEdit(ASSET_ROUTES.list)} />
}

export function AssetAuditRoute() {
  return <AssetAuditPage canEdit={useCanEdit(ASSET_ROUTES.audits)} />
}
