/** 증명서 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다 */
import type { HrState } from './hr-types'

const TYPES = ['employment', 'career'] as const
/** 증명서에 찍는 회사 이름. 실제 서버는 회사 정보에서 가져온다 */
const COMPANY_NAME = '(주)예시회사'

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const CERTIFICATE_STATE_VERSION = 1

export interface Certificate {
  id: string
  number: string
  type: (typeof TYPES)[number]
  employeeId: string
  employeeName: string
  departmentName: string
  position: string
  joinedAt: string
  /** 재직 중이면 null */
  leftAt: string | null
  purpose: string
  issuedAt: string
  companyName: string
}

export interface CertificateState {
  version: typeof CERTIFICATE_STATE_VERSION
  items: Certificate[]
}

export type CertificateFailure = { ok: false; status: 400 | 404 | 409; message: string }
export type CertificateResult = { ok: true; state: CertificateState; issued: Certificate } | CertificateFailure

const fail = (status: CertificateFailure['status'], message: string): CertificateFailure => ({ ok: false, status, message })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

export function createCertificateState(): CertificateState {
  return { version: CERTIFICATE_STATE_VERSION, items: [] }
}

/** 신청하면 바로 발급한다. 다시 인쇄해도 같도록 발급할 때의 직원 정보를 보관한다 */
export function issueCertificate(state: CertificateState, hr: HrState, body: unknown, today: string): CertificateResult {
  if (!isRecord(body)) return fail(400, '요청 본문을 읽을 수 없습니다.')
  const type = TYPES.find((value) => value === body['type'])
  const purpose = typeof body['purpose'] === 'string' ? body['purpose'].trim().slice(0, 100) : ''
  if (type === undefined) return fail(400, '증명서 종류를 골라 주세요.')
  if (purpose === '') return fail(400, '용도를 입력해 주세요.')
  const employee = hr.employees.find((row) => row.id === body['employeeId'])
  if (employee === undefined) return fail(404, '직원을 찾을 수 없습니다.')
  if (type === 'employment' && employee.status !== 'active') return fail(409, '퇴사한 직원은 경력증명서를 발급해 주세요.')
  const year = today.slice(0, 4)
  const sequence = state.items.filter((item) => item.issuedAt.startsWith(year)).length + 1
  const issued: Certificate = {
    id: `cert-${state.items.length + 1}`,
    number: `CERT-${year}-${String(sequence).padStart(4, '0')}`,
    type,
    employeeId: employee.id,
    employeeName: employee.name,
    departmentName: hr.departments.find((row) => row.id === employee.departmentId)?.name ?? '',
    position: employee.position,
    joinedAt: employee.joinedAt,
    leftAt: employee.status === 'left' ? employee.leftAt : null,
    purpose,
    issuedAt: today,
    companyName: COMPANY_NAME,
  }
  return { ok: true, state: { ...state, items: [...state.items, issued] }, issued }
}
