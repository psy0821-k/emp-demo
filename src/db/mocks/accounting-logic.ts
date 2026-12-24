import { isRecord } from './mock-values'
import { voucherOf } from './payroll-logic'
import type { PayrollState } from './payroll-logic'
import { JOURNAL_LINE_LIMITS } from '../../configs/accounting-config'
import type { Account, Journal } from '../../types/accounting-types'

/** 회계 목 서버의 규칙. 실제 서버(accounting/AccountingService)와 같다 */

export const ACCOUNTS: readonly Account[] = [
  { code: '101', name: '현금', type: 'asset' },
  { code: '102', name: '보통예금', type: 'asset' },
  { code: '110', name: '의료미수금', type: 'asset' },
  { code: '120', name: '의료기기', type: 'asset' },
  { code: '201', name: '미지급급여', type: 'liability' },
  { code: '202', name: '미지급비용', type: 'liability' },
  { code: '203', name: '예수금', type: 'liability' },
  { code: '301', name: '기본금', type: 'equity' },
  { code: '401', name: '의료수익', type: 'revenue' },
  { code: '510', name: '급여', type: 'expense' },
  { code: '511', name: '복리후생비', type: 'expense' },
  { code: '520', name: '재료비', type: 'expense' },
  { code: '530', name: '관리운영비', type: 'expense' },
]

const MAX_AMOUNT = 999_999_999_999
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export interface StoredJournal extends Journal {
  /** 급여 전표와 그 반대 전표가 가리키는 달 */
  sourceKey?: string
  reversedOf?: string
}

export type WriteResult = { ok: true; journals: StoredJournal[] } | { ok: false; message: string }

const nextId = (journals: readonly StoredJournal[]) => String(journals.length + 1)
const lastDayOf = (month: string) => {
  const [year, monthNumber] = month.split('-').map(Number)
  return new Date(Date.UTC(year ?? 0, monthNumber ?? 0, 0)).toISOString().slice(0, 10)
}
const isActivePayroll = (journal: StoredJournal, journals: readonly StoredJournal[]) =>
  journal.source === 'payroll' && !journals.some((other) => other.reversedOf === journal.id)

/** 마감한 달에는 급여 전표를 만들고, 마감이 취소된 달에는 차변과 대변을 바꾼 전표를 남긴다 */
export function syncPayroll(journals: readonly StoredJournal[], payroll: PayrollState): StoredJournal[] {
  const result = [...journals]
  for (const journal of journals) {
    const month = journal.sourceKey
    if (month === undefined || !isActivePayroll(journal, journals) || payroll.closed[month] !== undefined) continue
    result.push({
      id: nextId(result),
      date: journal.date,
      description: `${month} 급여 마감 취소`,
      source: 'reversal',
      sourceKey: month,
      reversedOf: journal.id,
      lines: journal.lines.map((line) => ({ ...line, debit: line.credit, credit: line.debit })),
    })
  }
  for (const month of Object.keys(payroll.closed).sort()) {
    if (result.some((journal) => journal.sourceKey === month && isActivePayroll(journal, result))) continue
    const voucher = voucherOf(payroll, month)
    if (voucher === null) continue
    result.push({
      id: nextId(result),
      date: lastDayOf(month),
      description: `${month} 급여 마감`,
      source: 'payroll',
      sourceKey: month,
      lines: voucher.entries.map((entry) => ({
        accountCode: ACCOUNTS.find((account) => account.name === entry.account)?.code ?? '',
        accountName: entry.account,
        detail: entry.detail,
        debit: entry.debit,
        credit: entry.credit,
      })),
    })
  }
  return result
}

const isAmount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= MAX_AMOUNT

function readLine(raw: unknown): Journal['lines'][number] | undefined {
  if (!isRecord(raw)) return undefined
  const account = ACCOUNTS.find((item) => item.code === raw['accountCode'])
  const { debit, credit } = raw
  // 한 줄은 차변과 대변 중 한쪽만 쓴다
  if (account === undefined || !isAmount(debit) || !isAmount(credit) || (debit === 0) === (credit === 0)) return undefined
  return { accountCode: account.code, accountName: account.name, detail: '', debit, credit }
}

export function writeJournal(journals: readonly StoredJournal[], body: unknown): WriteResult {
  const invalid = { ok: false, message: '전표 날짜, 적요, 계정과 금액을 확인해 주세요.' } as const
  if (!isRecord(body)) return invalid
  const { date, description, lines: raw } = body
  const text = typeof description === 'string' ? description.trim() : ''
  if (typeof date !== 'string' || !DATE_PATTERN.test(date) || text === '' || text.length > 100 || !Array.isArray(raw)) return invalid
  if (raw.length < JOURNAL_LINE_LIMITS.min || raw.length > JOURNAL_LINE_LIMITS.max) return invalid
  const lines = raw.map(readLine)
  if (!lines.every((line) => line !== undefined)) return invalid
  const sum = (side: 'debit' | 'credit') => lines.reduce((total, line) => total + line[side], 0)
  if (sum('debit') !== sum('credit')) return { ok: false, message: '차변 합과 대변 합이 같아야 합니다.' }
  return { ok: true, journals: [...journals, { id: nextId(journals), date, description: text, source: 'manual', lines }] }
}

/** 자산과 비용은 차변이, 부채, 자본, 수익은 대변이 늘어나는 쪽이다 */
const balanceOf = (type: Account['type'], debit: number, credit: number) =>
  type === 'asset' || type === 'expense' ? debit - credit : credit - debit

export function journalsOf(journals: readonly StoredJournal[], month: string): Journal[] {
  return journals
    .filter((journal) => journal.date.startsWith(month))
    .reverse()
    .map(({ id, date, description, source, lines }) => ({ id, date, description, source, lines }))
}

export function trialBalanceOf(journals: readonly StoredJournal[], month: string) {
  const lines = journals.filter((journal) => journal.date <= lastDayOf(month)).flatMap((journal) => journal.lines)
  const rows = ACCOUNTS.flatMap((account) => {
    const own = lines.filter((line) => line.accountCode === account.code)
    if (own.length === 0) return []
    const debit = own.reduce((sum, line) => sum + line.debit, 0)
    const credit = own.reduce((sum, line) => sum + line.credit, 0)
    return [{ ...account, debit, credit, balance: balanceOf(account.type, debit, credit) }]
  })
  return {
    rows,
    totalDebit: rows.reduce((sum, row) => sum + row.debit, 0),
    totalCredit: rows.reduce((sum, row) => sum + row.credit, 0),
  }
}

export function accountLedgerOf(journals: readonly StoredJournal[], code: string, month: string) {
  const account = ACCOUNTS.find((item) => item.code === code)
  if (account === undefined) return undefined
  const rows = [...journals]
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((journal) => journal.lines.filter((line) => line.accountCode === code).map((line) => ({ journal, line })))
  const opening = rows
    .filter(({ journal }) => journal.date < `${month}-01`)
    .reduce((sum, { line }) => sum + balanceOf(account.type, line.debit, line.credit), 0)
  let balance = opening
  const lines = rows
    .filter(({ journal }) => journal.date.startsWith(month))
    .map(({ journal, line }) => {
      balance += balanceOf(account.type, line.debit, line.credit)
      return {
        journalId: journal.id,
        date: journal.date,
        description: journal.description,
        debit: line.debit,
        credit: line.credit,
        balance,
      }
    })
  return { account, opening, lines }
}
