import { bypass, http } from 'msw'
import { z } from 'zod'
import { REMEMBERED_LOGIN_MS, signOut } from './auth-logic'
import { API_BASE_URL } from './mock-config'
import { update } from './mock-handler-utils'
import type { MockUser } from './mock-state'

/*
 * 목과 실제 서버를 함께 쓸 때의 로그인 연결.
 * 인증 요청은 실제 서버가 답하고, 그 결과를 목 저장소에도 적어 남은 목 핸들러가 같은 사용자로 인식하게 한다.
 */

const serverUserSchema = z.object({
  loginId: z.string(),
  name: z.string(),
  role: z.object({ id: z.string(), name: z.string() }).nullish(),
})

type ServerUser = z.infer<typeof serverUserSchema>

/** 같은 아이디의 목 계정이 있으면 그 id를 유지해 목 데이터와의 연결이 끊기지 않게 한다 */
async function signInToMock({ loginId, name, role }: ServerUser): Promise<void> {
  await update((state) => {
    const existing = state.users.find((user) => user.loginId === loginId)
    // 비밀번호 해시를 비워 두면 목 로그인으로는 들어올 수 없다
    const base: MockUser = existing ?? { id: `u-${loginId}`, loginId, name, salt: '', passwordHash: '' }
    const user: MockUser = { ...base, name, role: role ?? undefined, locked: false }
    return {
      ...state,
      users: [...state.users.filter((candidate) => candidate.id !== user.id), user],
      // 세션의 만료는 실제 서버가 판단한다
      signedIn: { userId: user.id, expiresAt: Date.now() + REMEMBERED_LOGIN_MS },
    }
  })
}

/** 서버로 그대로 보내고, 성공하면 응답의 사용자를 목에 반영한다 */
async function forwardAndSync(request: Request, readUser: (body: unknown) => unknown): Promise<Response> {
  const response = await fetch(bypass(request))
  if (response.ok) {
    const body: unknown = await response.clone().json()
    await signInToMock(serverUserSchema.parse(readUser(body)))
  }
  return response
}

export const serverBridgeHandlers = [
  http.post(`${API_BASE_URL}/auth/login`, ({ request }) =>
    forwardAndSync(request, (body) => (body as { user?: unknown }).user),
  ),
  http.get(`${API_BASE_URL}/auth/me`, ({ request }) => forwardAndSync(request, (body) => body)),
  http.post(`${API_BASE_URL}/auth/logout`, async ({ request }) => {
    await update(signOut)
    return fetch(bypass(request))
  }),
]
