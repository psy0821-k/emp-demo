import type { HttpClient } from '../api/types'

/** 서버 경로의 기본 앞부분. 서버가 다르면 한 곳에서 바꾼다 */
export const APPROVAL_PATHS = {
  approvals: '/approvals',
  approvers: '/approvers',
} as const

/** 라우터에 등록할 화면 주소 */
export const APPROVAL_ROUTES = {
  inbox: '/approvals',
  write: '/approvals/new',
  detail: '/approvals/:id',
} as const

export interface ApprovalConnection {
  client: HttpClient
  paths?: Partial<Record<keyof typeof APPROVAL_PATHS, string>> | undefined
}

/** 지출 항목. 바꾸면 서버의 목록도 함께 바꾼다 */
export const EXPENSE_CATEGORIES = ['식비', '교통비', '비품', '접대비', '기타'] as const

/** 영수증으로 받는 파일 */
export const RECEIPT_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf']
export const RECEIPT_MAX_BYTES = 1024 * 1024

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

export function isSafeId(id: string): boolean {
  return ID_PATTERN.test(id)
}

/** 상세 화면의 주소 */
export function approvalDetailRoute(id: string): string {
  return `${APPROVAL_ROUTES.inbox}/${encodeURIComponent(id)}`
}

/** 서버 경로. id를 주면 형식을 확인해 인코딩하고, 허용 형식이 아니면 요청을 만들지 않고 오류를 던진다 */
export function approvalPath(connection: Pick<ApprovalConnection, 'paths'>, name: keyof typeof APPROVAL_PATHS, id?: string, tail?: string): string {
  const root = (connection.paths?.[name] ?? APPROVAL_PATHS[name]).replace(/\/+$/, '')
  if (id === undefined) return root
  if (!isSafeId(id)) throw new Error('id 형식이 올바르지 않습니다.')
  return [root, encodeURIComponent(id), tail].filter((part) => part !== undefined).join('/')
}
