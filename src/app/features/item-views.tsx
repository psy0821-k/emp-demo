import { ITEM_ROUTE_PATTERNS } from '../../configs/item-config'
import { ItemDetailPage } from '../../pages/ItemDetail'
import { ItemListPage } from '../../pages/ItemList'
import { useCanEdit } from '../../hooks/useCanEdit'

const LIST_ROUTE = ITEM_ROUTE_PATTERNS.list

/** 등록 버튼은 목록 권한 페이지의 등록 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
export function ItemListRoute() {
  return <ItemListPage canEdit={useCanEdit(LIST_ROUTE, 'create')} />
}

/** 수정, 폐지, 이미지, 거래처별 단가 버튼은 목록 권한 페이지의 수정 권한이 있을 때만 보인다 */
export function ItemDetailRoute() {
  return <ItemDetailPage canEdit={useCanEdit(LIST_ROUTE)} />
}
