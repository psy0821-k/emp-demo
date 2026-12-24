import type { HttpClient } from '../types/api-types'
import { fetchCurrentUser, isUnauthorized } from './fetch-current-user'
import { createRefresher } from './refresh-token'
import { createTokenStore } from './token-store'
import { LOGIN_TIMEOUT_MS } from '../configs/limits'
import type { AuthStrategyFactory, AuthUser } from '../contexts/AuthContext'

export interface JwtOptions {
  loginPath: string
  logoutPath: string
  mePath: string
  refreshPath: string
}

const DEFAULT_OPTIONS: JwtOptions = {
  loginPath: '/auth/login',
  logoutPath: '/auth/logout',
  mePath: '/auth/me',
  refreshPath: '/auth/refresh',
}

interface TokenLoginResponse {
  accessToken: string
  user: AuthUser
}

/** JWT 방식: 액세스 토큰은 헤더로 보내고, 갱신은 httpOnly 쿠키의 리프레시 토큰으로 한다 */
export function jwtStrategy(overrides: Partial<JwtOptions> = {}): AuthStrategyFactory {
  const options = { ...DEFAULT_OPTIONS, ...overrides }

  return ({ getClient, expire }) => {
    const store = createTokenStore()
    const { refresh, settle } = createRefresher(getClient, store, options.refreshPath)

    const signOut = () => {
      store.clear()
      expire()
    }

    const postLogout = (client: HttpClient) => client.post<void>(options.logoutPath, undefined, { skipAuthRefresh: true })

    /** 액세스 토큰만 만료되었으면 리프레시 쿠키가 남으므로, 갱신한 뒤 다시 요청한다 */
    const requestLogout = async (client: HttpClient) => {
      try {
        await postLogout(client)
      } catch (error) {
        if (!isUnauthorized(error)) throw error
        if ((await refresh()) !== 'refreshed') return
        await postLogout(client).catch((retried: unknown) => {
          if (!isUnauthorized(retried)) throw retried
        })
      }
    }

    return {
      clientConfig: {
        credentials: 'include',
        getHeaders: (): Record<string, string> => {
          const token = store.get()
          return token === undefined ? {} : { Authorization: `Bearer ${token}` }
        },
        onUnauthorized: async () => {
          // 갱신 여부를 확인하지 못하면 refresh가 던지고, 로그인 상태는 유지된다
          const result = await refresh()
          if (result === 'refreshed') return 'retry'
          // stale이면 그 사이의 로그인이나 로그아웃을 그대로 둔다
          if (result === 'rejected') signOut()
          return 'fail'
        },
        onRetryUnauthorized: signOut,
      },
      login: async (client, request) => {
        // 이전 갱신의 응답 쿠키가 새 로그인의 쿠키를 덮어쓰지 않게 먼저 끝낸다
        await settle()
        const { accessToken, user } = await client.post<TokenLoginResponse>(options.loginPath, request, {
          skipAuthRefresh: true,
          timeoutMs: LOGIN_TIMEOUT_MS,
        })
        store.replace(accessToken)
        return user
      },
      restore: async (client) => {
        // 토큰이 있으면 그대로 확인해, 리프레시 토큰을 불필요하게 갱신하지 않는다
        if (store.get() !== undefined) {
          const user = await fetchCurrentUser(client, options.mePath)
          if (user !== null) return user
        }
        const result = await refresh()
        if (result === 'stale') throw new Error('로그인 상태가 바뀌어 확인을 중단했습니다.')
        return result === 'refreshed' ? fetchCurrentUser(client, options.mePath) : null
      },
      forget: store.clear,
      dropCredentials: store.clear,
      logout: async (client) => {
        await settle()
        try {
          await requestLogout(client)
        } finally {
          store.clear()
        }
      },
    }
  }
}
