import type { HttpClient } from '../types/api-types'
import { adminAccountPath } from '../configs/admin-account-config'
import type { AdminAccountApiOptions } from '../configs/admin-account-config'
import {
  accountPageSchema,
  accountSchema,
  assertValidAccountId,
  employeeOptionListSchema,
  roleListSchema,
} from '../types/admin-account-types'
import type { AccountInput } from '../types/admin-account-types'

const SEARCH_MAX_LENGTH = 100

/** 계정 조회, 등록, 수정. 응답은 검증하고 모양이 다르면 실패한다 */
export function createAdminAccountApi(client: HttpClient, options: AdminAccountApiOptions = {}) {
  const base = adminAccountPath(options.basePath)
  const accountPath = (id: string) => {
    assertValidAccountId(id)
    return adminAccountPath(options.basePath, encodeURIComponent(id))
  }

  return {
    async roles(signal?: AbortSignal) {
      return roleListSchema.parse(await client.get(adminAccountPath(options.basePath, 'roles'), { signal }))
    },
    async employees(signal?: AbortSignal) {
      return employeeOptionListSchema.parse(await client.get(adminAccountPath(options.basePath, 'employees'), { signal }))
    },
    /** 검색어는 앞뒤 공백을 지우고 100자까지만 보낸다 */
    async list(query: string, page: number, size: number, signal?: AbortSignal) {
      const trimmed = Array.from(query.trim()).slice(0, SEARCH_MAX_LENGTH).join('')
      const params = { query: trimmed === '' ? undefined : trimmed, page, size }
      return accountPageSchema.parse(await client.get(base, { query: params, signal }))
    },
    async create(input: AccountInput) {
      const body: AccountInput = { ...input }
      return accountSchema.parse(await client.post(base, body))
    },
    async update(id: string, input: AccountInput) {
      // 아이디는 바꿀 수 없으므로 본문에 넣지 않는다
      const body = { name: input.name, email: input.email, roleId: input.roleId, employeeId: input.employeeId }
      return accountSchema.parse(await client.patch(accountPath(id), body))
    },
  }
}
