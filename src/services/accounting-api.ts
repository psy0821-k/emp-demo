import type { HttpClient } from '../types/api-types'
import { ACCOUNTING_PATH } from '../configs/accounting-config'
import { accountLedgerSchema, accountListSchema, journalListSchema, trialBalanceSchema } from '../types/accounting-types'
import type { JournalInput } from '../types/accounting-types'
import { isSafeId } from '../api/safe-id'

/** 회계 원장. 응답은 검증해 모양이 다르면 실패한다 */
export function createAccountingApi(client: HttpClient) {
  const root = ACCOUNTING_PATH
  return {
    async accounts(signal?: AbortSignal) {
      return accountListSchema.parse(await client.get(`${root}/accounts`, { signal }))
    },
    async journals(month: string, signal?: AbortSignal) {
      return journalListSchema.parse(await client.get(`${root}/journals`, { query: { month }, signal }))
    },
    async write(journal: JournalInput) {
      await client.post(`${root}/journals`, { ...journal })
    },
    async trialBalance(month: string, signal?: AbortSignal) {
      return trialBalanceSchema.parse(await client.get(`${root}/trial-balance`, { query: { month }, signal }))
    },
    async ledger(code: string, month: string, signal?: AbortSignal) {
      if (!isSafeId(code)) throw new Error('id 형식이 올바르지 않습니다.')
      const path = `${root}/accounts/${encodeURIComponent(code)}/ledger`
      return accountLedgerSchema.parse(await client.get(path, { query: { month }, signal }))
    },
  }
}
