import type { HttpClient, HttpClientConfig } from '../api/types'

type Flag = 0 | 1

/** 로그인 사용자 응답. role과 permissions는 권한 기능을 쓸 때 백엔드가 내려 준다 */
export interface AuthUser {
  id: string
  name: string
  role?: { id: string; name: string } | undefined
  permissions?: Record<string, { create: Flag; read: Flag; update: Flag; delete: Flag }> | undefined
}

export interface LoginRequest {
  loginId: string
  password: string
  /** 로그인 유지. 서버가 쿠키 만료 기간을 정할 때 쓴다 */
  rememberMe?: boolean | undefined
}

export interface AuthState {
  /** unavailable: 네트워크나 서버 오류로 로그인 여부를 확인하지 못함 */
  status: 'loading' | 'authenticated' | 'anonymous' | 'unavailable'
  user: AuthUser | null
  /** 로그인 상태가 만료되어 로그아웃되었으면 true */
  isExpired: boolean
}

/** 세션과 JWT가 각각 구현하는 인증 방식 */
export interface AuthStrategy {
  clientConfig: Pick<
    HttpClientConfig,
    'getHeaders' | 'credentials' | 'onUnauthorized' | 'onRetryUnauthorized'
  >
  login: (client: HttpClient, request: LoginRequest) => Promise<AuthUser>
  /** 서버나 SDK에서 로그인 상태를 확인한다. 로그인되어 있지 않으면 null, 확인할 수 없으면 던진다 */
  restore: (client: HttpClient) => Promise<AuthUser | null>
  logout: (client: HttpClient) => Promise<void>
  /** 다른 탭에서 로그아웃했을 때 이 탭이 가진 토큰을 지운다. 서버 요청 실패는 무시한다 */
  forget?: (() => Promise<void> | void) | undefined
  /** 다른 탭에서 계정이 바뀌었을 때, 이 탭에 남은 이전 계정의 토큰을 버려 다시 받게 한다 */
  dropCredentials?: (() => void) | undefined
}

export interface AuthStrategyContext {
  getClient: () => HttpClient
  /** 로그인이 만료되었음을 알린다 */
  expire: () => void
}

export type AuthStrategyFactory = (context: AuthStrategyContext) => AuthStrategy
