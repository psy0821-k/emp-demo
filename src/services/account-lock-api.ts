import type { HttpClient } from '../api/types'
import { adminAccountPath } from '../admin-account/admin-account-config'
import type { AdminAccountApiOptions } from '../admin-account/admin-account-config'
import { accountSchema, assertValidAccountId } from '../admin-account/admin-account-types'

/** 계정 잠금과 해제 */
export function createAccountLockApi(client: HttpClient, options: AdminAccountApiOptions = {}) {
  const actionPath = (id: string, action: string) => {
    assertValidAccountId(id)
    return adminAccountPath(options.basePath, `${encodeURIComponent(id)}/${action}`)
  }
  return {
    async lock(id: string) {
      return accountSchema.parse(await client.post(actionPath(id, 'lock')))
    },
    async unlock(id: string) {
      return accountSchema.parse(await client.post(actionPath(id, 'unlock')))
    },
  }
}
