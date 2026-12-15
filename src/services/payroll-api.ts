import type { HttpClient } from '../types/api-types'
import { PAYROLL_PATH } from '../configs/payroll-config'
import type { PayrollConnection } from '../contexts/PayrollContext'
import { ledgerSchema, payslipListSchema, settingsSchema, voucherSchema } from '../types/payroll-types'
import type { PayEdit, Rates, Wage } from '../types/payroll-types'
import { isSafeId } from '../api/safe-id'

/** 급여. 금액 계산은 서버가 하며, 응답은 검증해 모양이 다르면 실패한다 */
export function createPayrollApi(client: HttpClient, connection: Pick<PayrollConnection, 'basePath'> = {}) {
  const root = (connection.basePath ?? PAYROLL_PATH).replace(/\/+$/, '')
  const safe = (id: string) => {
    if (!isSafeId(id)) throw new Error('id 형식이 올바르지 않습니다.')
    return encodeURIComponent(id)
  }
  return {
    async ledger(month: string, signal?: AbortSignal) {
      return ledgerSchema.parse(await client.get(`${root}/ledger`, { query: { month }, signal }))
    },
    async editLine(month: string, userId: string, edit: PayEdit) {
      await client.put(`${root}/ledger/${safe(month)}/${safe(userId)}`, { ...edit })
    },
    async close(month: string) {
      await client.post(`${root}/ledger/${safe(month)}/close`)
    },
    async reopen(month: string) {
      await client.post(`${root}/ledger/${safe(month)}/reopen`)
    },
    async settings(signal?: AbortSignal) {
      return settingsSchema.parse(await client.get(`${root}/settings`, { signal }))
    },
    async setRates(rates: Rates) {
      await client.put(`${root}/settings/rates`, { ...rates })
    },
    async setWage(userId: string, wage: Wage) {
      await client.put(`${root}/settings/wages/${safe(userId)}`, { ...wage })
    },
    async voucher(month: string, signal?: AbortSignal) {
      return voucherSchema.parse(await client.get(`${root}/voucher`, { query: { month }, signal })).voucher
    },
    async payslips(signal?: AbortSignal) {
      return payslipListSchema.parse(await client.get(`${root}/payslips`, { signal }))
    },
  }
}
