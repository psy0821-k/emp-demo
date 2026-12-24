import { PARTNER_ROUTE_PATTERNS } from '../configs/partner-config'
import { useCanEdit } from '../hooks/usePermission'
import { lazyPage } from './lazy-page'

const PartnerDetailPage = lazyPage(() => import('../pages/PartnerDetail'), 'PartnerDetailPage')
const PartnerListPage = lazyPage(() => import('../pages/PartnerList'), 'PartnerListPage')

const LIST_ROUTE = PARTNER_ROUTE_PATTERNS.list

/** 등록 버튼은 목록 권한 페이지의 등록 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
export function PartnerListRoute() {
  return <PartnerListPage canEdit={useCanEdit(LIST_ROUTE, 'create')} />
}

/** 수정, 폐지, 담당자 버튼은 목록 권한 페이지의 수정 권한이 있을 때만 보인다 */
export function PartnerDetailRoute() {
  return <PartnerDetailPage canEdit={useCanEdit(LIST_ROUTE)} />
}
