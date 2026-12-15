import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { DepartmentClientContext } from '../../contexts/DepartmentContext'
import { DepartmentPage } from '../../pages/Department'
import { useCanEdit } from '../../hooks/useCanEdit'

import { DEPARTMENTS_ROUTE } from '../../configs/routes'
const connection = { client: httpClient }

export function DepartmentProvider({ children }: { children: ReactNode }) {
  return <DepartmentClientContext.Provider value={connection}>{children}</DepartmentClientContext.Provider>
}

export function DepartmentRoute() {
  return <DepartmentPage canEdit={useCanEdit(DEPARTMENTS_ROUTE)} />
}
