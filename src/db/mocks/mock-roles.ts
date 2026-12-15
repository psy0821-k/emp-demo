import { DEFAULT_ROLES, NEW_USER_ROLE_ID } from '../../auth/default-roles'
import { PERMISSION_PAGES } from '../../auth/permission-pages'
import { MOCK_ADMIN } from './mock-accounts'
import type { MockRole, SeedAccount } from './mock-state'

/** 서버 응답 형태의 권한(1, 0). 페이지 id별 등록, 조회, 수정, 삭제 */
export type WirePermissions = Record<string, Record<'create' | 'read' | 'update' | 'delete', 0 | 1>>

const isAdminId = (id: string) => id.toLowerCase() === MOCK_ADMIN.loginId

/** 역할마다 계정 하나(아이디는 역할 id). 역할 id가 admin이면 그 역할이 admin 계정을 대신한다 */
const HAS_ADMIN_ROLE = DEFAULT_ROLES.some((role) => isAdminId(role.id))

/** 로그인 화면에 안내하는 시험 계정 */
export const MOCK_ACCOUNTS: { loginId: string; label: string }[] = [
  ...(HAS_ADMIN_ROLE ? [] : [{ loginId: MOCK_ADMIN.loginId, label: `${MOCK_ADMIN.role.name}(모든 권한)` }]),
  ...DEFAULT_ROLES.map((role) => ({ loginId: role.id, label: role.name })),
]

/** 목 서버에 미리 만들어 둘 계정 */
export function seedAccounts(): SeedAccount[] {
  return [
    ...(HAS_ADMIN_ROLE ? [] : [{ loginId: MOCK_ADMIN.loginId, name: MOCK_ADMIN.name, role: MOCK_ADMIN.role }]),
    ...DEFAULT_ROLES.map((role) => ({ loginId: role.id, name: `${role.name} (시험)`, role: { id: role.id, name: role.name } })),
  ]
}

function allPermissions(): WirePermissions {
  return Object.fromEntries(PERMISSION_PAGES.map((page) => [page.id, { create: 1, read: 1, update: 1, delete: 1 }]))
}

/** 역할의 권한. 역할을 찾지 못하면 권한이 없다(admin 계정만 모든 권한) */
export function permissionsOf(role: MockRole | undefined): WirePermissions {
  if (role === undefined) return {}
  const found = DEFAULT_ROLES.find((candidate) => candidate.id === role.id)
  if (found !== undefined) return found.permissions
  return role.id === MOCK_ADMIN.role.id ? allPermissions() : {}
}

/** 가입한 사용자에게 줄 역할. 기본 역할이 없으면 역할 없이 가입된다 */
export function newUserRole(): MockRole | undefined {
  const found = DEFAULT_ROLES.find((role) => role.id === NEW_USER_ROLE_ID)
  return found === undefined ? undefined : { id: found.id, name: found.name }
}
