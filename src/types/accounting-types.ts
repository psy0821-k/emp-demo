import { z } from 'zod'

export const accountSchema = z.object({
  code: z.string(),
  name: z.string(),
  type: z.enum(['asset', 'liability', 'equity', 'revenue', 'expense']),
})
export const accountListSchema = z.array(accountSchema)

export const journalSchema = z.object({
  id: z.string(),
  date: z.string(),
  description: z.string(),
  source: z.enum(['manual', 'payroll', 'reversal']),
  lines: z.array(z.object({ accountCode: z.string(), accountName: z.string(), detail: z.string(), debit: z.number(), credit: z.number() })),
})
export const journalListSchema = z.array(journalSchema)

export const trialBalanceSchema = z.object({
  rows: z.array(accountSchema.extend({ debit: z.number(), credit: z.number(), balance: z.number() })),
  totalDebit: z.number(),
  totalCredit: z.number(),
})

export const accountLedgerSchema = z.object({
  account: accountSchema,
  opening: z.number(),
  lines: z.array(
    z.object({
      journalId: z.string(),
      date: z.string(),
      description: z.string(),
      debit: z.number(),
      credit: z.number(),
      balance: z.number(),
    }),
  ),
})

export type Account = z.infer<typeof accountSchema>
export type Journal = z.infer<typeof journalSchema>
export type TrialBalance = z.infer<typeof trialBalanceSchema>
export type AccountLedger = z.infer<typeof accountLedgerSchema>

export interface JournalInput {
  date: string
  description: string
  lines: { accountCode: string; debit: number; credit: number }[]
}
