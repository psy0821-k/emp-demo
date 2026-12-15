import { ASSET_ROUTES } from '../../configs/asset-config'
import type { AppFeature } from '../app-feature'
import { AssetProvider } from '../../contexts/AssetContext/provider'
import { AssetAuditRoute, AssetDetailRoute, AssetListRoute } from './asset-routes'
/** 장비·자산 화면. 권한 모듈과 함께면 목록과 실사 주소를 권한 페이지로 등록해야 열린다. 상세는 목록 권한을 따른다 */
export const assetFeature: AppFeature = {
  name: '장비·자산',
  Provider: AssetProvider,
  routes: [
    { path: ASSET_ROUTES.list, element: <AssetListRoute /> },
    { path: ASSET_ROUTES.detail, element: <AssetDetailRoute /> },
    { path: ASSET_ROUTES.audits, element: <AssetAuditRoute /> },
  ],
  menu: [
    { path: ASSET_ROUTES.list, label: '장비·자산' },
    { path: ASSET_ROUTES.audits, label: '자산 실사' },
  ],
  pageAliases: [{ path: ASSET_ROUTES.detail, pageRoute: ASSET_ROUTES.list, action: 'read' }],
}
