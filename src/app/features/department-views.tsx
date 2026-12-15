import { DepartmentPage } from '../../pages/Department'
import { useCanEdit } from '../../hooks/useCanEdit'

import { DEPARTMENTS_ROUTE } from '../../configs/routes'
export function DepartmentRoute() {
  return <DepartmentPage canEdit={useCanEdit(DEPARTMENTS_ROUTE)} />
}
