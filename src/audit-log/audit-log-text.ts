import type { AuditLogText, AuditLogTextKey } from './audit-log-text-keys'

const MESSAGES: Record<AuditLogTextKey, string> = {
  pageTitle: "감사 로그",
  actor: "작업자",
  from: "시작일",
  to: "종료일",
  time: "시각",
  action: "작업",
  target: "대상",
  login: "로그인 성공",
  loginFail: "로그인 실패",
  create: "등록",
  update: "수정",
  delete: "삭제",
  loading: "불러오는 중입니다.",
  loadFailed: "불러오지 못했습니다.",
  empty: "기록이 없습니다.",
}

export const auditLogText: AuditLogText = (key) => MESSAGES[key]

/** 감사 로그 화면 문구 */
export function useAuditLogText(): AuditLogText {
  return auditLogText
}
