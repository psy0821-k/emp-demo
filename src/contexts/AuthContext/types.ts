import type { HttpClient, HttpClientConfig } from '../../types/api-types'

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
  clientConfig: Pick<HttpClientConfig, 'getHeaders' | 'credentials' | 'onUnauthorized' | 'onRetryUnauthorized'>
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

/** 이 탭에서 사용자가 직접 한 로그인과 로그아웃 */
export type AuthAction = { type: 'login'; userId: string } | { type: 'logout' }

export interface RevalidateOptions {
  /** 다른 계정으로 바뀐 것을 알고 확인한다. 확인하지 못하면 unavailable이 된다 */
  accountChanged?: boolean | undefined
}

export interface AuthSession {
  /** API 기본 주소. 간편로그인처럼 화면이 백엔드로 이동할 때 쓴다 */
  apiBaseUrl: string
  /** 인증이 연결된 HTTP 클라이언트. 앱의 모든 요청에 이것을 쓴다 */
  client: HttpClient
  getState: () => AuthState
  subscribe: (listener: () => void) => () => void
  /** 직접 한 로그인과 로그아웃만 알린다. 복구, 만료, 다른 탭의 반영은 알리지 않는다 */
  onAction: (listener: (action: AuthAction) => void) => () => void
  /** 접속 시의 복구. 확인하지 못해 unavailable이면 다시 부를 수 있다 */
  restore: () => Promise<void>
  /**
   * 화면을 바꾸지 않고 로그인 상태를 다시 확인한다. 확인하지 못하면 상태를 그대로 두고 false를 돌려준다.
   * 겹쳐 부르면 마지막 확인만 반영한다
   */
  revalidate: (options?: RevalidateOptions) => Promise<boolean>
  /** 서버에 로그아웃을 요청하지 않고 이 탭의 로그인 상태만 지운다 */
  forget: () => Promise<void>
  login: (request: LoginRequest) => Promise<void>
  logout: () => Promise<void>
  /** 로그인 폼이 아닌 수단(예: 팝업 로그인)으로 로그인한 결과를 반영한다 */
  signInWith: (signIn: () => Promise<AuthUser>) => Promise<void>
}
