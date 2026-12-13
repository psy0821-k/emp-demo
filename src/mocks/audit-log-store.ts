import type { AuditEntry } from './audit-log-logic'

const STORAGE_KEY = 'emp-mock-audit-log'
/** 브라우저 저장 공간이 차지 않게 최근 것만 남긴다. 실제 서버는 보관 기간을 정해 모두 남긴다 */
const MAX_ENTRIES = 1000

export function loadAuditLog(): AuditEntry[] {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')
    if (Array.isArray(raw)) return raw as AuditEntry[]
  } catch {
    // 읽지 못하면 빈 기록을 쓴다
  }
  return []
}

export function appendAuditLog(entry: Omit<AuditEntry, 'id'>): void {
  const entries = loadAuditLog()
  const next = [...entries, { ...entry, id: `audit-${Date.now()}-${entries.length}` }]
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next.slice(-MAX_ENTRIES)))
}
