import { HttpResponse } from 'msw'
import { APPROVAL_STATE_VERSION, createApprovalState } from './approval-logic'
import type { ApprovalResult, ApprovalState } from './approval-logic'
import { currentUser } from './auth-logic'
import { MOCK_ADMIN, MOCK_PASSWORD } from './mock-accounts'
import { errorReply, mockStore } from './mock-handler-utils'
import { createSalt, hashPassword } from './mock-password'
import type { MockUser } from './mock-state'

const STORAGE_KEY = 'emp-mock-approval'

/** 결재를 시험하려면 다른 사람이 필요해 목 서버에 넣는 계정. 비밀번호는 시험 계정과 같다 */
const DEMO_APPROVERS = [
  { loginId: 'manager', name: '김팀장 (manager)' },
  { loginId: 'director', name: '이부장 (director)' },
]

/** 시험 결재자가 없으면 만들고, 지금 로그인한 사람과 전체 사용자를 돌려준다 */
export async function loadPeople(): Promise<{ me: MockUser | undefined; users: MockUser[] }> {
  const state = await mockStore.load()
  const missing = DEMO_APPROVERS.filter((demo) => !state.users.some((user) => user.loginId === demo.loginId))
  const added = await Promise.all(
    missing.map(async ({ loginId, name }): Promise<MockUser> => {
      const salt = createSalt()
      return {
        id: `u-${loginId}`,
        loginId,
        name,
        salt,
        passwordHash: await hashPassword(MOCK_PASSWORD, salt),
        role: { ...MOCK_ADMIN.role },
      }
    }),
  )
  const users = [...state.users, ...added]
  if (added.length > 0) mockStore.save({ ...state, users })
  return { me: currentUser(state, Date.now()), users }
}

function isState(raw: unknown): raw is ApprovalState {
  if (typeof raw !== 'object' || raw === null) return false
  const state = raw as Partial<ApprovalState>
  return state.version === APPROVAL_STATE_VERSION && typeof state.nextId === 'number' && Array.isArray(state.docs)
}

/** 저장된 결재 문서. 없거나 깨졌으면 빈 상태로 시작한다 */
export function loadApprovalState(): ApprovalState {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (isState(raw)) return raw
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createApprovalState()
}

/** 성공하면 저장하고 빈 응답을, 실패하면 상태 코드와 문구로 답한다 */
export function replyApproval(result: ApprovalResult) {
  if (!result.ok) return errorReply(result.status, result.message)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.state))
  } catch {
    // 영수증이 쌓이면 브라우저 저장 공간이 찰 수 있다
    return errorReply(400, '브라우저 저장 공간이 부족합니다.')
  }
  return new HttpResponse(null, { status: 204 })
}
