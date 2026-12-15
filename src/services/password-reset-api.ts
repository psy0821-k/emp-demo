import type { HttpClient } from '../api/types'
import { adminAccountPath } from '../admin-account/admin-account-config'
import type { AdminAccountApiOptions } from '../admin-account/admin-account-config'
import { assertValidAccountId } from '../admin-account/admin-account-types'

/** 비밀번호 초기화. 임시 비밀번호는 서버가 만들어 전달하며 화면은 비밀번호를 받지 않는다 */
export function createPasswordResetApi(client: HttpClient, options: AdminAccountApiOptions = {}) {
  return {
    async reset(id: string) {
      assertValidAccountId(id)
      await client.post(adminAccountPath(options.basePath, `${encodeURIComponent(id)}/reset-password`))
    },
  }
}
