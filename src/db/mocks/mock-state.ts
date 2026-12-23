import { MOCK_PASSWORD } from './mock-accounts'
import { createSalt, hashPassword } from './mock-password'
import { seedAccounts } from './mock-roles'

export interface MockRole {
  id: string
  name: string
}

export interface MockUser {
  id: string
  loginId: string
  name: string
  salt: string
  passwordHash: string
  role?: MockRole | undefined
  email?: string | undefined
  /** 잠긴 계정은 로그인할 수 없다 */
  locked?: boolean | undefined
  lastLoginAt?: string | undefined
  /** 로그인한 시각(최근 순) */
  logins?: string[] | undefined
  /** 연결한 직원. 부서별 근무 인원을 셀 때 쓴다 */
  employeeId?: string | undefined
}

/** 목 서버가 기억하는 것. 로그인 중 표시는 실제 서버의 세션이나 리프레시 쿠키 자리다 */
export interface MockState {
  version: number
  users: MockUser[]
  signedIn: { userId: string; expiresAt: number } | null
}

/** 저장 형식이 바뀌면 올린다. 맞지 않는 저장본은 버리고 처음 상태로 시작한다 */
export const MOCK_STATE_VERSION = 1

/** 처음 상태에 미리 만들어 둘 계정 */
export interface SeedAccount {
  loginId: string
  name: string
  role?: MockRole | undefined
}

async function toUser({ loginId, name, role }: SeedAccount): Promise<MockUser> {
  const salt = createSalt()
  return { id: `u-${loginId}`, loginId, name, salt, passwordHash: await hashPassword(MOCK_PASSWORD, salt), role }
}

export async function createSeedState(): Promise<MockState> {
  return { version: MOCK_STATE_VERSION, users: await Promise.all(seedAccounts().map(toUser)), signedIn: null }
}
