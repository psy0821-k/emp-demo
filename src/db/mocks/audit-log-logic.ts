/** 감사 로그 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다 */

export type AuditAction = 'login' | 'loginFail' | 'create' | 'update' | 'delete'

export interface AuditEntry {
  id: string
  /** 시각(ISO 8601) */
  at: string
  actor: string
  action: AuditAction
  /** 요청한 주소. 본문(비밀번호, 개인정보)은 남기지 않는다 */
  target: string
}

export interface AuditFilter {
  actor: string
  /** `YYYY-MM-DD`. 빈 글자면 제한 없음 */
  from: string
  to: string
}

export const LOGIN_PATH = '/auth/login'

/**
 * 남길 작업인지와 그 종류. 로그인 성공과 실패, 성공한 등록·수정·삭제만 남기고 조회는 남기지 않는다.
 * `path`는 API 기준 주소를 뺀 경로다.
 */
export function classifyRequest(method: string, path: string, status: number): AuditAction | undefined {
  const isSuccess = status >= 200 && status < 300
  if (path === LOGIN_PATH) return method === 'POST' ? (isSuccess ? 'login' : 'loginFail') : undefined
  if (!isSuccess || path.startsWith('/auth/')) return undefined
  if (method === 'DELETE') return 'delete'
  if (method === 'PUT' || method === 'PATCH') return 'update'
  if (method !== 'POST') return undefined
  // `/assets`처럼 목록에 보내면 등록, `/assets/1/dispose`처럼 특정 대상에 보내면 수정이다
  return path.split('/').filter(Boolean).length === 1 ? 'create' : 'update'
}

const localDay = (at: string): string => new Date(at).toLocaleDateString('sv-SE')

/** 작업자 이름(일부)과 기간(양 끝 포함)으로 거른다. 최근 것이 먼저다 */
export function searchAuditLog(entries: readonly AuditEntry[], filter: AuditFilter): AuditEntry[] {
  const actor = filter.actor.trim().toLowerCase()
  return entries
    .filter((entry) => {
      const day = localDay(entry.at)
      return (
        entry.actor.toLowerCase().includes(actor) && (filter.from === '' || day >= filter.from) && (filter.to === '' || day <= filter.to)
      )
    })
    .reverse()
}
