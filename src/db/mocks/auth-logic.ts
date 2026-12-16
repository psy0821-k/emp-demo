import { hashPassword, createSalt } from './mock-password'
import { newUserRole, permissionsOf } from './mock-roles'
import type { WirePermissions } from './mock-roles'
import type { MockRole, MockState, MockUser } from './mock-state'

/** 로그인 응답에 담는 사용자 정보. 비밀번호 해시와 솔트는 내보내지 않는다 */
export interface PublicUser {
  id: string
  name: string
  role?: MockRole | undefined
  /** 권한(permission)을 함께 생성한 경우에만 담는다 */
  permissions?: WirePermissions | undefined
}

/** 로그인 유지를 켜지 않은 로그인이 유지되는 시간 */
export const SHORT_LOGIN_MS = 8 * 60 * 60 * 1000
/** 로그인 유지를 켠 로그인이 유지되는 시간 */
export const REMEMBERED_LOGIN_MS = 7 * 24 * 60 * 60 * 1000

export function toPublicUser({ id, name, role }: MockUser): PublicUser {
  return { id, name, role, permissions: permissionsOf(role) }
}

/** 아이디와 비밀번호가 맞으면 사용자를 돌려준다. 아이디가 없든 비밀번호가 틀리든 같은 결과다 */
export async function verifyLogin(state: MockState, loginId: string, password: string): Promise<MockUser | undefined> {
  const user = state.users.find((candidate) => candidate.loginId === loginId)
  // 없는 아이디도 해시를 한 번 계산해 응답 시간 차이로 아이디 존재를 알 수 없게 한다
  const hash = await hashPassword(password, user?.salt ?? 'unknown')
  return user !== undefined && user.locked !== true && hash === user.passwordHash ? user : undefined
}

export function signIn(state: MockState, userId: string, now: number, remember: boolean): MockState {
  const lifetime = remember ? REMEMBERED_LOGIN_MS : SHORT_LOGIN_MS
  const at = new Date(now).toISOString()
  const users = state.users.map((user) =>
    user.id === userId ? { ...user, lastLoginAt: at, logins: [at, ...(user.logins ?? [])].slice(0, 50) } : user,
  )
  return { ...state, users, signedIn: { userId, expiresAt: now + lifetime } }
}

export function signOut(state: MockState): MockState {
  return { ...state, signedIn: null }
}

/** 지금 로그인 중인 사용자. 만료되었거나 계정이 없으면 undefined */
export function currentUser(state: MockState, now: number): MockUser | undefined {
  const { signedIn } = state
  if (signedIn === null || signedIn.expiresAt <= now) return undefined
  return state.users.find((user) => user.id === signedIn.userId && user.locked !== true)
}

export interface SignupInput {
  loginId: string
  name: string
  password: string
}

export type RegisterResult = { ok: true; state: MockState } | { ok: false; reason: 'duplicate' }

export async function registerUser(
  state: MockState,
  { loginId, name, password }: SignupInput,
  createId: () => string,
): Promise<RegisterResult> {
  if (state.users.some((user) => user.loginId === loginId)) return { ok: false, reason: 'duplicate' }
  const salt = createSalt()
  const user: MockUser = {
    id: createId(),
    loginId,
    name,
    salt,
    passwordHash: await hashPassword(password, salt),
    role: newUserRole(),
  }
  return { ok: true, state: { ...state, users: [...state.users, user] } }
}

/** 요청 본문에서 문자열 필드만 꺼낸다. 모양이 다르면 undefined */
export function readStrings<Key extends string>(body: unknown, keys: readonly Key[]): Record<Key, string> | undefined {
  if (typeof body !== 'object' || body === null) return undefined
  const entries = keys.map((key) => [key, (body as Record<string, unknown>)[key]] as const)
  if (!entries.every((entry): entry is readonly [Key, string] => typeof entry[1] === 'string')) return undefined
  return Object.fromEntries(entries) as Record<Key, string>
}

export interface LoginInput {
  loginId: string
  password: string
  rememberMe: boolean
}

export function readLoginInput(body: unknown): LoginInput | undefined {
  const input = readStrings(body, ['loginId', 'password'])
  if (input === undefined) return undefined
  const rememberMe = (body as Record<string, unknown>)['rememberMe'] === true
  return { ...input, rememberMe }
}

export const LOGIN_FAILED_MESSAGE = '아이디 또는 비밀번호가 올바르지 않습니다.'

/** 새 비밀번호 규칙. 서버(PasswordPolicy)와 같은 기준이고, 어긋나면 문구를 돌려준다 */
export function checkNewPassword(password: string, currentPassword: string): string | undefined {
  if (password.length < 8) return '비밀번호는 8자 이상이어야 합니다.'
  if (!/[A-Za-z가-힣]/.test(password) || !/\d/.test(password)) return '영문과 숫자를 함께 넣어 주세요.'
  if (password === currentPassword) return '현재 비밀번호와 다른 비밀번호를 입력해 주세요.'
  return undefined
}
