import { ITEM_ROUTE_PATTERNS } from '../configs/item-config'
import type { AppFeature } from './feature-types'
import { ItemProvider } from '../contexts/ItemContext/provider'
import { CategoryRoute, ItemDetailRoute, ItemListRoute, UnitRoute } from './item-routes'
import { ITEM_CATEGORIES_ROUTE, UNITS_ROUTE } from '../configs/routes'
import { lazyPage } from './lazy-page'

const ItemCreatePage = lazyPage(() => import('../pages/ItemForm'), 'ItemCreatePage')
const ItemEditPage = lazyPage(() => import('../pages/ItemForm'), 'ItemEditPage')

const LIST_ROUTE = ITEM_ROUTE_PATTERNS.list

/**
 * 품목 화면(목록, 등록, 상세, 수정). 권한 모듈과 함께면 권한 페이지에 목록 경로(/items) 하나만 등록하면 된다:
 * 등록 화면은 등록 권한, 상세는 조회 권한, 수정 화면은 수정 권한을 따른다(pageAliases).
 * 화면 주소는 ITEM_ROUTE_PATTERNS, 서버 경로는 ItemClientContext의 값(basePath, categoriesPath, unitsPath)으로 바꾼다.
 * 분류 관리(/item-categories)와 단위 관리(/units)는 해당 옵션을 골랐을 때만 있으며 각각 권한 페이지로 등록해야 열린다.
 */
export const itemFeature: AppFeature = {
  name: '품목',
  Provider: ItemProvider,
  routes: [
    { path: LIST_ROUTE, element: <ItemListRoute /> },
    { path: ITEM_ROUTE_PATTERNS.create, element: <ItemCreatePage /> },
    { path: ITEM_ROUTE_PATTERNS.detail, element: <ItemDetailRoute /> },
    { path: ITEM_ROUTE_PATTERNS.edit, element: <ItemEditPage /> },
    { path: ITEM_CATEGORIES_ROUTE, element: <CategoryRoute /> },
    { path: UNITS_ROUTE, element: <UnitRoute /> },
  ],
  // 등록 주소가 상세 주소(:itemId)와도 맞으므로 등록을 먼저 둔다
  pageAliases: [
    { path: ITEM_ROUTE_PATTERNS.create, pageRoute: LIST_ROUTE, action: 'create' },
    { path: ITEM_ROUTE_PATTERNS.edit, pageRoute: LIST_ROUTE, action: 'update' },
    { path: ITEM_ROUTE_PATTERNS.detail, pageRoute: LIST_ROUTE, action: 'read' },
  ],
  menu: [
    { path: LIST_ROUTE, label: '품목' },
    { path: ITEM_CATEGORIES_ROUTE, label: '품목 분류' },
    { path: UNITS_ROUTE, label: '단위' },
  ],
}
