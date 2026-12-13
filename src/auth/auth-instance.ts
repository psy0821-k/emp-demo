import { createAuthSession } from './auth-session'
import { jwtStrategy } from './jwt-client'

/** 인증 상태와 HTTP 클라이언트. 앱의 모든 요청은 authSession.client를 쓴다 */
export const authSession = createAuthSession({
  strategy: jwtStrategy(),
  clientConfig: { baseUrl: import.meta.env['VITE_API_BASE_URL'] ?? '/api' },
})
