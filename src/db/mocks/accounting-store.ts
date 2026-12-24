import { syncPayroll } from './accounting-logic'
import type { StoredJournal } from './accounting-logic'
import type { PayrollState } from './payroll-logic'

const STORAGE_KEY = 'emp-mock-accounting'

function readJournals(): StoredJournal[] {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (Array.isArray(raw)) return raw as StoredJournal[]
  } catch {
    // 읽지 못하면 빈 목록을 쓴다
  }
  return []
}

export function saveJournals(journals: StoredJournal[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(journals))
}

/** 급여 마감 상태를 반영한 전표 목록 */
export function loadJournals(payroll: PayrollState): StoredJournal[] {
  const journals = syncPayroll(readJournals(), payroll)
  saveJournals(journals)
  return journals
}
