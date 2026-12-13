import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { DepartmentClientContext } from '../../department/department-context'
import { DepartmentPage } from '../../department/department-page'
import { useCanEdit } from './use-can-edit'

/** 부서 화면 경로. 권한 모듈과 함께면 이 경로를 권한 페이지로 등록한다 */
export const DEPARTMENTS_ROUTE = '/departments'

const connection = { client: httpClient }

export function DepartmentProvider({ children }: { children: ReactNode }) {
  return <DepartmentClientContext.Provider value={connection}>{children}</DepartmentClientContext.Provider>
}

export function DepartmentRoute() {
  return <DepartmentPage canEdit={useCanEdit(DEPARTMENTS_ROUTE)} />
}
