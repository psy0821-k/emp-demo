import { authSession } from '../auth/auth-instance'

/** 앱의 API 요청에 쓰는 클라이언트. 로그인 토큰을 붙이고, 만료되면 갱신해 다시 요청한다 */
export const httpClient = authSession.client
