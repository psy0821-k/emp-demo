import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { PARTNER_ROUTE_PATTERNS } from '../../partner/partner-config'
import { PartnerClientContext } from '../../partner/partner-context'
import { PartnerDetailPage } from '../../partner/partner-detail-page'
import { PartnerListPage } from '../../partner/partner-list-page'
import { useCanEdit } from './use-can-edit'

const connection = { client: httpClient }
const LIST_ROUTE = PARTNER_ROUTE_PATTERNS.list

export function PartnerProvider({ children }: { children: ReactNode }) {
  return <PartnerClientContext.Provider value={connection}>{children}</PartnerClientContext.Provider>
}

/** 등록 버튼은 목록 권한 페이지의 등록 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
export function PartnerListRoute() {
  return <PartnerListPage canEdit={useCanEdit(LIST_ROUTE, 'create')} />
}

/** 수정, 폐지, 담당자 버튼은 목록 권한 페이지의 수정 권한이 있을 때만 보인다 */
export function PartnerDetailRoute() {
  return <PartnerDetailPage canEdit={useCanEdit(LIST_ROUTE)} />
}
