import { CategoryPage } from '../../pages/ItemCategory'
import { useCanEdit } from '../../hooks/useCanEdit'

import { ITEM_CATEGORIES_ROUTE } from '../../configs/routes'
export function CategoryRoute() {
  return <CategoryPage canEdit={useCanEdit(ITEM_CATEGORIES_ROUTE)} />
}
