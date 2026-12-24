import { ITEM_ROUTE_PATTERNS } from '../configs/item-config'
import { useCanEdit } from '../hooks/usePermission'
import { ITEM_CATEGORIES_ROUTE, UNITS_ROUTE } from '../configs/routes'
import { lazyPage } from './lazy-page'

const ItemDetailPage = lazyPage(() => import('../pages/ItemDetail'), 'ItemDetailPage')
const ItemListPage = lazyPage(() => import('../pages/ItemList'), 'ItemListPage')
const CategoryPage = lazyPage(() => import('../pages/ItemCategory'), 'CategoryPage')
const UnitPage = lazyPage(() => import('../pages/ItemUnit'), 'UnitPage')

const LIST_ROUTE = ITEM_ROUTE_PATTERNS.list

/** 등록 버튼은 목록 권한 페이지의 등록 권한이 있을 때만 보인다(서버가 최종으로 검증한다) */
export function ItemListRoute() {
  return <ItemListPage canEdit={useCanEdit(LIST_ROUTE, 'create')} />
}

/** 수정, 폐지, 이미지, 거래처별 단가 버튼은 목록 권한 페이지의 수정 권한이 있을 때만 보인다 */
export function ItemDetailRoute() {
  return <ItemDetailPage canEdit={useCanEdit(LIST_ROUTE)} />
}

/** 분류 관리 화면(`item-category` 옵션을 골랐을 때). 쓰기 버튼은 수정 권한이 있을 때만 보인다 */
export function CategoryRoute() {
  return <CategoryPage canEdit={useCanEdit(ITEM_CATEGORIES_ROUTE)} />
}

/** 단위 관리 화면(`item-unit` 옵션을 골랐을 때). 쓰기 버튼은 수정 권한이 있을 때만 보인다 */
export function UnitRoute() {
  return <UnitPage canEdit={useCanEdit(UNITS_ROUTE)} />
}
