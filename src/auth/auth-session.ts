import { createHttpClient } from '../api/http-client'
import type { HttpClientConfig } from '../types/api-types'
import { toLoginError } from './login-error'
import { assertSecureUrl } from './secure-url'
import type { AuthAction, AuthSession, AuthState, AuthStrategyFactory, AuthUser } from '../contexts/AuthContext'

interface AuthSessionOptions {
  strategy: AuthStrategyFactory
  clientConfig: Pick<HttpClientConfig, 'baseUrl' | 'parseErrorBody' | 'timeoutMs'>
  /** HTTPS가 아닌 API 주소를 허용한다. 사내망처럼 꼭 필요한 경우에만 쓴다 */
  allowInsecureHttp?: boolean | undefined
}

const ANONYMOUS: AuthState = { status: 'anonymous', user: null, isExpired: false }

/** 인증 상태와 HTTP 클라이언트를 함께 만든다. React 밖에서도 동작한다 */
export function createAuthSession({ strategy, clientConfig, allowInsecureHttp }: AuthSessionOptions): AuthSession {
  assertSecureUrl(clientConfig.baseUrl, allowInsecureHttp)
  let state: AuthState = { status: 'loading', user: null, isExpired: false }
  let restoring: Promise<void> | undefined
  const listeners = new Set<() => void>()
  const actionListeners = new Set<(action: AuthAction) => void>()
  // 로그인, 로그아웃, 계정 전환 때마다 올라간다. 그 전에 시작한 확인 결과와 요청의 401을 버리는 데 쓴다
  let generation = 0
  let isAccountUnconfirmed = false

  const startGeneration = () => {
    generation += 1
    isAccountUnconfirmed = false
  }
  const announce = (action: AuthAction) => actionListeners.forEach((listener) => listener(action))

  const setState = (next: AuthState) => {
    state = next
    listeners.forEach((listener) => listener())
  }

  const auth = strategy({
    getClient: () => client,
    expire: () => {
      if (state.status === 'authenticated') setState({ ...ANONYMOUS, isExpired: true })
    },
  })
  const client = createHttpClient({
    ...clientConfig,
    ...auth.clientConfig,
    getSessionVersion: () => generation,
  })

  const toState = (user: AuthUser | null): AuthState => (user === null ? ANONYMOUS : { status: 'authenticated', user, isExpired: false })

  const runRestore = async () => {
    if (state.status === 'unavailable') setState({ ...ANONYMOUS, status: 'loading' })
    const next = await auth.restore(client).then(toState, (): AuthState => ({
      ...ANONYMOUS,
      status: 'unavailable',
    }))
    // 복구하는 동안 로그인했다면 그 결과를 덮어쓰지 않는다
    if (state.status === 'loading') setState(next)
  }

  const restore = () => {
    if (state.status === 'authenticated' || state.status === 'anonymous') return Promise.resolve()
    return (restoring ??= runRestore().finally(() => {
      restoring = undefined
    }))
  }

  let revalidation = 0
  let latestCheck = Promise.resolve(true)

  const runRevalidate = async (request: number): Promise<boolean> => {
    const before = state
    const startedIn = generation
    const user = await auth.restore(client).catch(() => undefined)
    // 더 새로운 확인이 있으면 그 결과를 따른다
    if (request !== revalidation) return latestCheck
    // 확인하는 동안 로그인이나 로그아웃으로 상태가 바뀌었으면 그 상태가 최신이다
    if (state !== before || startedIn !== generation) return true
    if (user === undefined) {
      // 계정이 바뀐 것을 아는데 확인하지 못하면 이전 계정의 화면을 남기지 않는다
      if (isAccountUnconfirmed) setState({ ...ANONYMOUS, status: 'unavailable' })
      return false
    }
    isAccountUnconfirmed = false
    // 다시 확인해 보니 다른 계정이면 이전 계정의 요청을 구분한다
    if (user !== null && before.user !== null && user.id !== before.user.id) startGeneration()
    if (user !== null) setState(toState(user))
    else if (before.status === 'authenticated') setState({ ...ANONYMOUS, isExpired: true })
    return true
  }

  const revalidate: AuthSession['revalidate'] = ({ accountChanged } = {}) => {
    if (state.status === 'loading' || state.status === 'unavailable') {
      return restore().then(() => state.status !== 'unavailable')
    }
    if (accountChanged === true && state.status === 'authenticated') {
      startGeneration()
      isAccountUnconfirmed = true
      auth.dropCredentials?.()
    }
    revalidation += 1
    latestCheck = runRevalidate(revalidation)
    return latestCheck
  }

  const signInWith: AuthSession['signInWith'] = async (signIn) => {
    const user = await signIn()
    startGeneration()
    setState({ status: 'authenticated', user, isExpired: false })
    announce({ type: 'login', userId: user.id })
  }

  return {
    signInWith,
    apiBaseUrl: clientConfig.baseUrl,
    client,
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    onAction: (listener) => {
      actionListeners.add(listener)
      return () => actionListeners.delete(listener)
    },
    restore,
    revalidate,
    forget: async () => {
      startGeneration()
      if (state.status === 'anonymous') return
      // 확인 중이었다면 늦게 도착하는 결과는 버려진다
      setState(ANONYMOUS)
      await Promise.resolve(auth.forget?.()).catch(() => undefined)
    },
    login: (request) =>
      signInWith(() =>
        auth.login(client, request).catch((error: unknown) => {
          throw toLoginError(error)
        }),
      ),
    logout: async () => {
      const wasSignedIn = state.status === 'authenticated'
      startGeneration()
      try {
        await auth.logout(client)
      } finally {
        // 서버 요청이 실패해도 화면의 로그인 상태는 지운다
        startGeneration()
        setState(ANONYMOUS)
        if (wasSignedIn) announce({ type: 'logout' })
      }
    },
  }
}
