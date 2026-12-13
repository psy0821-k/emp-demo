import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { AssetAuditPage } from '../../asset/asset-audit-page'
import { ASSET_ROUTES } from '../../asset/asset-config'
import { AssetClientContext } from '../../asset/asset-context'
import { AssetDetailPage } from '../../asset/asset-detail-page'
import { AssetListPage } from '../../asset/asset-list-page'
import { useCanEdit } from './use-can-edit'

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
