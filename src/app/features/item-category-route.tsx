import { CategoryPage } from '../../pages/ItemCategory'
import { useCanEdit } from '../../hooks/useCanEdit'

/** 품목 분류 관리 화면 경로. 권한 모듈과 함께면 이 경로를 권한 페이지로 등록한다 */
export const ITEM_CATEGORIES_ROUTE = '/item-categories'

export function CategoryRoute() {
  return <CategoryPage canEdit={useCanEdit(ITEM_CATEGORIES_ROUTE)} />
}
