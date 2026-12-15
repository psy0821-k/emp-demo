import type { HttpClient, QueryParams } from '../api/types'
import { employeePath } from '../employee/employee-config'
import type { EmployeeApiOptions } from '../employee/employee-config'
import { EMPLOYEE_FIELDS } from '../employee/employee-fields'
import { trimValues } from '../employee/employee-schema'
import { employeePageSchema, employeeSchema } from '../employee/employee-types'
import type { EmployeeValues } from '../employee/employee-types'

/** 직원 조회, 등록, 수정. 응답은 검증하고 모양이 다르면 실패한다 */
export function createEmployeeApi(client: HttpClient, options: EmployeeApiOptions = {}) {
  const { basePath } = options
  return {
    async list(query: QueryParams, signal?: AbortSignal) {
      return employeePageSchema.parse(await client.get(employeePath(basePath), { query, signal }))
    },
    async get(id: string, signal?: AbortSignal) {
      return employeeSchema.parse(await client.get(employeePath(basePath, id), { signal }))
    },
    /** 요청에는 항목 정의에 있는 값만 담는다. 사번은 서버가 정해 응답으로 돌려준다 */
    async create(values: EmployeeValues) {
      return employeeSchema.parse(await client.post(employeePath(basePath), trimValues(EMPLOYEE_FIELDS, values)))
    },
    async update(id: string, values: EmployeeValues) {
      return employeeSchema.parse(await client.put(employeePath(basePath, id), trimValues(EMPLOYEE_FIELDS, values)))
    },
  }
}
