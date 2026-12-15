import { useSearchParams } from 'react-router'
import { departmentQuery, readDepartmentId, withDepartment } from '../employee/department-filter-state'

/** 목록 요청에 더할 부서 조건과, 선택한 부서를 바꾸는 함수. 선택은 주소에 담긴다 */
export function useDepartmentFilter() {
  const [params, setParams] = useSearchParams()
  const departmentId = readDepartmentId(params)
  return {
    departmentId,
    query: departmentQuery(departmentId),
    select: (next: string | undefined) => setParams((current) => withDepartment(current, next)),
  }
}
