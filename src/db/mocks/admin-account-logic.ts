import { MOCK_PASSWORD } from './mock-accounts'
import { createSalt, hashPassword } from './mock-password'
import { seedAccounts } from './mock-roles'
import type { MockRole, MockState, MockUser } from './mock-state'

const LOGIN_ID_PATTERN = /^[a-z][a-z0-9._-]{3,29}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type AccountFailure = { ok: false; status: 400 | 404 | 409; message: string }
export type AccountResult = { ok: true; state: MockState; user: MockUser } | AccountFailure

const fail = (status: AccountFailure['status'], message: string): AccountFailure => ({ ok: false, status, message })

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null
const readText = (body: unknown, key: string): string => {
  const value = isRecord(body) ? body[key] : undefined
  return typeof value === 'string' ? value.trim() : ''
}

/** 계정에 지정할 수 있는 역할. 처음 상태의 시험 계정이 가진 역할이다 */
export function listRoles(): MockRole[] {
  const roles = seedAccounts().flatMap((account) => (account.role === undefined ? [] : [account.role]))
  return [...new Map(roles.map((role) => [role.id, role])).values()]
}

/** 화면에 내려 주는 모양. 비밀번호 해시와 솔트는 내보내지 않는다 */
export function toAccount(user: MockUser) {
  return {
    id: user.id,
    loginId: user.loginId,
    name: user.name,
    email: user.email ?? '',
    role: user.role ?? { id: '', name: '-' },
    locked: user.locked === true,
    lastLoginAt: user.lastLoginAt ?? null,
    employeeId: user.employeeId ?? '',
  }
}

export function listAccounts(state: MockState, query: string, page: number, size: number) {
  const keyword = query.trim().toLowerCase()
  const found = state.users.filter((user) =>
    [user.loginId, user.name, user.email ?? ''].some((value) => value.toLowerCase().includes(keyword)),
  )
  return { items: found.slice((page - 1) * size, page * size).map(toAccount), total: found.length }
}

/** 이름, 이메일, 역할의 공통 확인 */
function readProfile(body: unknown): { name: string; email: string; role: MockRole } | AccountFailure {
  const name = readText(body, 'name')
  if (name === '' || name.length > 50) return fail(400, '이름을 확인해 주세요.')
  const email = readText(body, 'email')
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return fail(400, '이메일을 확인해 주세요.')
  const role = listRoles().find((candidate) => candidate.id === readText(body, 'roleId'))
  if (role === undefined) return fail(400, '역할을 골라 주세요.')
  return { name, email, role }
}

/** employeeId를 보내지 않으면 그대로, 빈 글자면 연결을 푼다. 직원 한 명은 계정 하나에만 연결한다 */
function link(state: MockState, user: MockUser, body: unknown, employeeIds: readonly string[]): MockUser | AccountFailure {
  if (!isRecord(body) || body['employeeId'] === undefined) return user
  const employeeId = readText(body, 'employeeId')
  if (employeeId === (user.employeeId ?? '')) return user
  if (employeeId === '') return { ...user, employeeId: undefined }
  if (!employeeIds.includes(employeeId)) return fail(400, '연결할 직원을 골라 주세요.')
  if (state.users.some((other) => other.id !== user.id && other.employeeId === employeeId)) {
    return fail(409, '다른 계정에 연결된 직원입니다.')
  }
  return { ...user, employeeId }
}

const replaceUser = (state: MockState, user: MockUser): AccountResult => ({
  ok: true,
  user,
  state: { ...state, users: state.users.map((candidate) => (candidate.id === user.id ? user : candidate)) },
})

/** 임시 비밀번호. 실제 서버는 무작위로 만들어 전달하지만, 목 서버는 시험 계정과 같은 비밀번호를 쓴다 */
async function temporaryPassword() {
  const salt = createSalt()
  return { salt, passwordHash: await hashPassword(MOCK_PASSWORD, salt) }
}

export async function createAccount(
  state: MockState,
  body: unknown,
  id: string,
  employeeIds: readonly string[] = [],
): Promise<AccountResult> {
  const loginId = readText(body, 'loginId')
  if (!LOGIN_ID_PATTERN.test(loginId)) return fail(400, '아이디 형식을 확인해 주세요.')
  if (state.users.some((user) => user.loginId.toLowerCase() === loginId)) return fail(409, '이미 있는 아이디입니다.')
  const profile = readProfile(body)
  if ('ok' in profile) return profile
  const user = link(state, { id, loginId, ...profile, ...(await temporaryPassword()) }, body, employeeIds)
  if ('ok' in user) return user
  return { ok: true, user, state: { ...state, users: [...state.users, user] } }
}

export function updateAccount(state: MockState, id: string, body: unknown, employeeIds: readonly string[] = []): AccountResult {
  const user = state.users.find((candidate) => candidate.id === id)
  if (user === undefined) return fail(404, '계정을 찾을 수 없습니다.')
  const profile = readProfile(body)
  if ('ok' in profile) return profile
  // 본인의 역할을 바꾸면 관리 화면에 다시 들어오지 못할 수 있다
  if (state.signedIn?.userId === id && profile.role.id !== user.role?.id) return fail(409, '본인의 역할은 바꿀 수 없습니다.')
  const linked = link(state, { ...user, ...profile }, body, employeeIds)
  return 'ok' in linked ? linked : replaceUser(state, linked)
}

export function setAccountLocked(state: MockState, id: string, locked: boolean): AccountResult {
  const user = state.users.find((candidate) => candidate.id === id)
  if (user === undefined) return fail(404, '계정을 찾을 수 없습니다.')
  if (locked && state.signedIn?.userId === id) return fail(409, '본인 계정은 잠글 수 없습니다.')
  return replaceUser(state, { ...user, locked })
}

export async function resetPassword(state: MockState, id: string): Promise<AccountResult> {
  const user = state.users.find((candidate) => candidate.id === id)
  if (user === undefined) return fail(404, '계정을 찾을 수 없습니다.')
  return replaceUser(state, { ...user, ...(await temporaryPassword()) })
}

/** 로그인 이력(최근 순). 목 서버는 성공한 로그인만 기록한다 */
export function listLogins(state: MockState, id: string, page: number, size: number) {
  const logins = state.users.find((user) => user.id === id)?.logins ?? []
  const items = logins.slice((page - 1) * size, page * size).map((at) => ({ at, ip: '127.0.0.1', success: true, reason: null }))
  return { items, total: logins.length }
}
