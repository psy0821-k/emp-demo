import { describe, expect, it } from 'vitest'
import { accountLedgerOf, syncPayroll, trialBalanceOf, writeJournal } from './accounting-logic'
import { createPayrollState, closeMonth, reopenMonth, setWage } from './payroll-logic'

const PEOPLE = [{ id: 'u1', name: '직원' }]

const journal = (debit: number, credit: number) => ({
  date: '2026-03-10',
  description: '소모품 구입',
  lines: [
    { accountCode: '520', debit, credit: 0 },
    { accountCode: '102', debit: 0, credit },
  ],
})

const closedState = () => {
  const wage = { type: 'standard', annualSalary: 24_000_000, includedHours: 0, allowance: 0 }
  const waged = setWage(createPayrollState(), PEOPLE, 'u1', wage)
  if (!waged.ok) throw new Error(waged.message)
  const closed = closeMonth(waged.state, PEOPLE, '2026-03', () => 0)
  if (!closed.ok) throw new Error(closed.message)
  return closed.state
}

describe('전표', () => {
  it('차변 합과 대변 합이 다르면 저장하지 않는다', () => {
    expect(writeJournal([], journal(50_000, 40_000))).toEqual({ ok: false, message: '차변 합과 대변 합이 같아야 합니다.' })
  })

  it('시산표의 차변 합과 대변 합이 같고 계정별 잔액을 쌓는다', () => {
    const written = writeJournal([], journal(50_000, 50_000))
    if (!written.ok) throw new Error(written.message)
    const balance = trialBalanceOf(written.journals, '2026-03')
    expect(balance.totalDebit).toBe(50_000)
    expect(balance.totalCredit).toBe(50_000)
    expect(accountLedgerOf(written.journals, '520', '2026-04')?.opening).toBe(50_000)
  })
})

describe('급여 마감 전표', () => {
  it('마감한 달은 한 번만 만든다', () => {
    const state = closedState()
    expect(syncPayroll(syncPayroll([], state), state)).toHaveLength(1)
  })

  it('마감을 취소하면 반대 전표를 남겨 급여 잔액이 0이 된다', () => {
    const state = closedState()
    const reopened = reopenMonth(state, '2026-03')
    if (!reopened.ok) throw new Error(reopened.message)
    const journals = syncPayroll(syncPayroll([], state), reopened.state)
    expect(journals.map((item) => item.source)).toEqual(['payroll', 'reversal'])
    expect(accountLedgerOf(journals, '510', '2026-03')?.lines.at(-1)?.balance).toBe(0)
  })
})
