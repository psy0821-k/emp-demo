import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import type { HttpClient } from '../api/types'
import { DEFAULT_DEPARTMENTS_PATH } from '../employee/employee-config'
import { useEmployeeConnection } from '../employee/employee-context'
import { EMPLOYEES_KEY } from './useEmployees'

const departmentListSchema = z.array(
  z.object({
    id: z.string(),
    parentId: z
      .string()
      .nullish()
      .transform((value) => value ?? null),
    name: z.string(),
    active: z.boolean(),
  }),
)

/** 부서 목록의 한 줄. 목록 순서가 화면 순서다 */
export type DepartmentSummary = z.infer<typeof departmentListSchema>[number]

export const DEPARTMENT_LIST_KEY = [...EMPLOYEES_KEY, 'departments'] as const

/** 서버의 부서 목록. 응답은 검증하고 모양이 다르면 실패한다 */
export async function fetchDepartments(client: HttpClient, path: string, signal?: AbortSignal): Promise<DepartmentSummary[]> {
  return departmentListSchema.parse(await client.get(path, { signal }))
}

/** 부서 목록. 소속 부서 선택, 부서 필터, 선택 팝업이 같은 요청 키로 함께 쓴다. 필요 없으면(`enabled`가 거짓) 요청하지 않는다 */
export function useDepartmentList(enabled = true) {
  const { client, departmentsPath = DEFAULT_DEPARTMENTS_PATH } = useEmployeeConnection()
  return useQuery({
    queryKey: DEPARTMENT_LIST_KEY,
    enabled,
    staleTime: 0,
    queryFn: ({ signal }) => fetchDepartments(client, departmentsPath, signal),
  })
}
