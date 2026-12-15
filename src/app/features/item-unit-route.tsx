import { UnitPage } from '../../pages/ItemUnit'
import { useCanEdit } from '../../hooks/useCanEdit'

import { UNITS_ROUTE } from '../../configs/routes'
export function UnitRoute() {
  return <UnitPage canEdit={useCanEdit(UNITS_ROUTE)} />
}
