import { PARTNER_ROUTE_PATTERNS } from '../configs/partner-config'
import type { AppFeature } from './feature-types'
import { PartnerProvider } from '../contexts/PartnerContext/provider'
import { PartnerDetailRoute, PartnerListRoute } from './partner-routes'
import { lazyPage } from './lazy-page'

const PartnerCreatePage = lazyPage(() => import('../pages/PartnerForm'), 'PartnerCreatePage')
const PartnerEditPage = lazyPage(() => import('../pages/PartnerForm'), 'PartnerEditPage')
const LIST_ROUTE = PARTNER_ROUTE_PATTERNS.list

/**
 * 거래처 화면(목록, 등록, 상세, 수정). 권한 모듈과 함께면 권한 페이지에 목록 경로(/partners) 하나만 등록하면 된다:
 * 등록 화면은 등록 권한, 상세는 조회 권한, 수정 화면은 수정 권한을 따른다(pageAliases).
 * 화면 주소는 PARTNER_ROUTE_PATTERNS, 서버 경로는 PartnerClientContext의 값(basePath)으로 바꾼다.
 */
export const partnerFeature: AppFeature = {
  name: '거래처',
  Provider: PartnerProvider,
  routes: [
    { path: LIST_ROUTE, element: <PartnerListRoute /> },
    { path: PARTNER_ROUTE_PATTERNS.create, element: <PartnerCreatePage /> },
    { path: PARTNER_ROUTE_PATTERNS.detail, element: <PartnerDetailRoute /> },
    { path: PARTNER_ROUTE_PATTERNS.edit, element: <PartnerEditPage /> },
  ],
  // 등록 주소가 상세 주소(:partnerId)와도 맞으므로 등록을 먼저 둔다
  pageAliases: [
    { path: PARTNER_ROUTE_PATTERNS.create, pageRoute: LIST_ROUTE, action: 'create' },
    { path: PARTNER_ROUTE_PATTERNS.edit, pageRoute: LIST_ROUTE, action: 'update' },
    { path: PARTNER_ROUTE_PATTERNS.detail, pageRoute: LIST_ROUTE, action: 'read' },
  ],
  menu: [{ path: LIST_ROUTE, label: '거래처' }],
}
