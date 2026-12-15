import { z } from 'zod'
import type { HttpClient } from '../types/api-types'
import { EXPENSE_PATH } from '../configs/expense-config'
import type { ExpenseConnection } from '../contexts/ExpenseContext'
import { isSafeId } from '../api/safe-id'

const expenseSchema = z.object({
  docId: z.string(),
  number: z.string(),
  title: z.string(),
  requesterName: z.string(),
  usedAt: z.string(),
  amount: z.number(),
  category: z.string(),
  receipt: z.object({ name: z.string(), dataUrl: z.string().startsWith('data:') }).optional(),
  paidAt: z.string().nullable(),
})
const expenseListSchema = z.object({ items: z.array(expenseSchema), totalAmount: z.number() })
const budgetListSchema = z.array(z.object({ category: z.string(), budget: z.number(), used: z.number(), remaining: z.number() }))

export type Expense = z.infer<typeof expenseSchema>
export type PaymentStatus = 'waiting' | 'paid'

/** 경비와 예산. 응답은 검증해 모양이 다르면 실패한다 */
export function createExpenseApi(client: HttpClient, connection: Pick<ExpenseConnection, 'basePath'> = {}) {
  const root = (connection.basePath ?? EXPENSE_PATH).replace(/\/+$/, '')
  return {
    async mine(month: string, signal?: AbortSignal) {
      return expenseListSchema.parse(await client.get(`${root}/me`, { query: { month }, signal }))
    },
    async payments(status: PaymentStatus, signal?: AbortSignal) {
      return expenseListSchema.parse(await client.get(`${root}/payments`, { query: { status }, signal }))
    },
    async pay(docId: string, paidAt: string) {
      if (!isSafeId(docId)) throw new Error('id 형식이 올바르지 않습니다.')
      await client.post(`${root}/${encodeURIComponent(docId)}/pay`, { paidAt })
    },
    async budgets(year: number, signal?: AbortSignal) {
      return budgetListSchema.parse(await client.get(`${root}/budgets`, { query: { year: String(year) }, signal }))
    },
    async setBudget(year: number, category: string, amount: number) {
      await client.put(`${root}/budgets`, { year, category, amount })
    },
  }
}
