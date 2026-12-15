import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { AssetAuditPage } from '../../pages/AssetAudit'
import { ASSET_ROUTES } from '../../configs/asset-config'
import { AssetClientContext } from '../../contexts/AssetContext'
import { AssetDetailPage } from '../../pages/AssetDetail'
import { AssetListPage } from '../../pages/AssetList'
import { useCanEdit } from '../../hooks/useCanEdit'

const connection = { client: httpClient }

export function AssetProvider({ children }: { children: ReactNode }) {
  return <AssetClientContext.Provider value={connection}>{children}</AssetClientContext.Provider>
}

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
