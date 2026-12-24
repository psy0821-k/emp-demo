import { useCanEdit } from '../hooks/usePermission'

import { DEPARTMENTS_ROUTE } from '../configs/routes'
import { lazyPage } from './lazy-page'

const DepartmentPage = lazyPage(() => import('../pages/Department'), 'DepartmentPage')
export function DepartmentRoute() {
  return <DepartmentPage canEdit={useCanEdit(DEPARTMENTS_ROUTE)} />
}
