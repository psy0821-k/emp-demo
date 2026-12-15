import type { AppMenuItem, AppRoute } from '../app-feature'
import { CategoryRoute } from './item-category-route'
import { ITEM_CATEGORIES_ROUTE } from '../../configs/routes'
/** 품목 분류 관리 화면(`item-category` 옵션을 골랐을 때) */
export const categoryRoutes: AppRoute[] = [{ path: ITEM_CATEGORIES_ROUTE, element: <CategoryRoute /> }]
export const categoryMenu: AppMenuItem[] = [{ path: ITEM_CATEGORIES_ROUTE, label: '품목 분류' }]
