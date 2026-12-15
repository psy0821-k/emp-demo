import type { HttpClient } from '../api/types'
import { departmentPath } from '../department/department-config'
import type { DepartmentApiOptions } from '../department/department-config'
import { departmentListSchema, departmentSchema } from '../department/department-types'
import type { CreateDepartmentInput, UpdateDepartmentInput } from '../department/department-types'

/** 부서 조회, 등록, 수정. 응답은 검증하고 모양이 다르면 실패한다 */
export function createDepartmentApi(client: HttpClient, options: DepartmentApiOptions = {}) {
  const { basePath } = options
  return {
    async list(signal?: AbortSignal) {
      return departmentListSchema.parse(await client.get(departmentPath(basePath), { signal }))
    },
    /** 요청에는 허용한 값만 담는다 */
    async create(input: CreateDepartmentInput) {
      const body: CreateDepartmentInput = { name: input.name.trim(), parentId: input.parentId }
      return departmentSchema.parse(await client.post(departmentPath(basePath), body))
    },
    async update(id: string, input: UpdateDepartmentInput) {
      const body: UpdateDepartmentInput = { name: input.name.trim() }
      return departmentSchema.parse(await client.put(departmentPath(basePath, id), body))
    },
  }
}
