import type { HttpClient } from '../api/types'
import { adminAccountPath } from '../admin-account/admin-account-config'
import type { AdminAccountApiOptions } from '../admin-account/admin-account-config'
import { assertValidAccountId, loginHistoryPageSchema } from '../admin-account/admin-account-types'

/** 로그인 이력 조회. 응답은 검증하고 모양이 다르면 실패한다 */
export function createLoginHistoryApi(client: HttpClient, options: AdminAccountApiOptions = {}) {
  return {
    async list(id: string, page: number, size: number, signal?: AbortSignal) {
      assertValidAccountId(id)
      const path = adminAccountPath(options.basePath, `${encodeURIComponent(id)}/login-history`)
      return loginHistoryPageSchema.parse(await client.get(path, { query: { page, size }, signal }))
    },
  }
}
