import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { ITEM_ROUTE_PATTERNS } from '../../configs/item-config'
import { ItemClientContext } from '../../contexts/ItemContext'
import { ItemDetailPage } from '../../pages/ItemDetail'
import { ItemListPage } from '../../pages/ItemList'
import { useCanEdit } from '../../hooks/useCanEdit'

const connection = { client: httpClient }
const LIST_ROUTE = ITEM_ROUTE_PATTERNS.list

export function ItemProvider({ children }: { children: ReactNode }) {
  return <ItemClientContext.Provider value={connection}>{children}</ItemClientContext.Provider>
}

/** 등록 버튼은 목록 권한 페이지의 등록 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
export function ItemListRoute() {
  return <ItemListPage canEdit={useCanEdit(LIST_ROUTE, 'create')} />
}

/** 수정, 폐지, 이미지, 거래처별 단가 버튼은 목록 권한 페이지의 수정 권한이 있을 때만 보인다 */
export function ItemDetailRoute() {
  return <ItemDetailPage canEdit={useCanEdit(LIST_ROUTE)} />
}
