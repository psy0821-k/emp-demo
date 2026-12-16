import { http, HttpResponse } from 'msw'
import {
  LOGIN_FAILED_MESSAGE,
  checkNewPassword,
  currentUser,
  readLoginInput,
  readStrings,
  signIn,
  signOut,
  toPublicUser,
  verifyLogin,
} from './auth-logic'
import { API_BASE_URL } from './mock-config'
import { createSalt, hashPassword } from './mock-password'
import { errorReply, mockStore, unauthorizedReply, update } from './mock-handler-utils'

/** 액세스 토큰이 유효한 시간 */
const ACCESS_TOKEN_MS = 15 * 60 * 1000
const TOKEN_PREFIX = 'mock'

/** 서명 없는 가짜 토큰. 실제 서버는 서명한 JWT를 내려 준다 */
const createAccessToken = (userId: string, now: number) => `${TOKEN_PREFIX}.${userId}.${now + ACCESS_TOKEN_MS}`

/** Authorization 헤더가 유효한 액세스 토큰이면 사용자 id를 돌려준다 */
function readAccessToken(header: string | null, now: number): string | undefined {
  const [scheme, token] = header?.split(' ') ?? []
  if (scheme !== 'Bearer' || token === undefined) return undefined
  const [prefix, userId, expiresAt] = token.split('.')
  if (prefix !== TOKEN_PREFIX || userId === undefined || Number(expiresAt) <= now) return undefined
  return userId
}

/** JWT 방식 목: 액세스 토큰은 응답으로만 주고, 로그인 상태(리프레시 쿠키 자리)는 목 저장소에 둔다 */
export const authHandlers = [
  http.post(`${API_BASE_URL}/auth/login`, async ({ request }) => {
    const input = readLoginInput(await request.json().catch(() => undefined))
    if (input === undefined) return errorReply(400, '아이디와 비밀번호를 입력해 주세요.')
    const user = await verifyLogin(await mockStore.load(), input.loginId, input.password)
    if (user === undefined) return errorReply(401, LOGIN_FAILED_MESSAGE)
    const now = Date.now()
    await update((state) => signIn(state, user.id, now, input.rememberMe))
    return HttpResponse.json({ accessToken: createAccessToken(user.id, now), user: toPublicUser(user) })
  }),

  http.post(`${API_BASE_URL}/auth/refresh`, async () => {
    const now = Date.now()
    const user = currentUser(await mockStore.load(), now)
    return user === undefined ? unauthorizedReply() : HttpResponse.json({ accessToken: createAccessToken(user.id, now) })
  }),

  http.get(`${API_BASE_URL}/auth/me`, async ({ request }) => {
    const now = Date.now()
    const userId = readAccessToken(request.headers.get('Authorization'), now)
    const user = currentUser(await mockStore.load(), now)
    return user === undefined || user.id !== userId ? unauthorizedReply() : HttpResponse.json(toPublicUser(user))
  }),

  http.post(`${API_BASE_URL}/auth/password`, async ({ request }) => {
    const now = Date.now()
    const userId = readAccessToken(request.headers.get('Authorization'), now)
    const state = await mockStore.load()
    const user = currentUser(state, now)
    if (user === undefined || user.id !== userId) return unauthorizedReply()
    const input = readStrings(await request.json().catch(() => undefined), ['currentPassword', 'newPassword'])
    if (input === undefined) return errorReply(400, '입력값을 확인해 주세요.')
    if ((await verifyLogin(state, user.loginId, input.currentPassword)) === undefined) {
      return errorReply(400, '입력값을 확인해 주세요.', { currentPassword: '현재 비밀번호가 올바르지 않습니다.' })
    }
    const problem = checkNewPassword(input.newPassword, input.currentPassword)
    if (problem !== undefined) return errorReply(400, '입력값을 확인해 주세요.', { newPassword: problem })
    const salt = createSalt()
    const passwordHash = await hashPassword(input.newPassword, salt)
    await update((current) => ({
      ...current,
      users: current.users.map((candidate) => (candidate.id === user.id ? { ...candidate, salt, passwordHash } : candidate)),
    }))
    return new HttpResponse(null, { status: 204 })
  }),

  http.post(`${API_BASE_URL}/auth/logout`, async () => {
    await update(signOut)
    return new HttpResponse(null, { status: 204 })
  }),
]
