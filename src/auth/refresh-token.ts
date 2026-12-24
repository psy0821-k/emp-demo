import { ApiError } from '../api/api-error'
import { LOGIN_TIMEOUT_MS } from '../configs/limits'
import type { HttpClient } from '../types/api-types'
import type { TokenStore } from './token-store'

/** stale: 갱신하는 동안 로그인하거나 로그아웃해서 결과를 버렸다 */
export type RefreshResult = 'refreshed' | 'rejected' | 'stale'

/** 서버가 갱신을 거절한 것인지. 요청 시간 초과, 요청 제한, 서버 오류는 거절이 아니다 */
function isRejected(error: unknown): boolean {
  if (!(error instanceof ApiError)) return false
  return error.status >= 400 && error.status < 500 && ![408, 429].includes(error.status)
}

/**
 * 갱신 도구를 만든다. 같은 로그인 세션에서 동시에 여러 번 불러도 갱신 요청은 한 번만 보낸다.
 * 네트워크나 서버 오류로 확인하지 못하면 그 에러를 던진다.
 */
export function createRefresher(getClient: () => HttpClient, store: TokenStore, path: string) {
  let pending: { version: number; result: Promise<RefreshResult> } | undefined

  const run = async (version: number): Promise<RefreshResult> => {
    try {
      const { accessToken } = await getClient().post<{ accessToken: string }>(path, undefined, {
        skipAuthRefresh: true,
        // 첫 방문의 로그인 상태 확인이 서버를 깨우는 요청이 되므로 로그인만큼 기다린다
        timeoutMs: LOGIN_TIMEOUT_MS,
      })
      if (store.getVersion() !== version) return 'stale'
      store.set(accessToken)
      return 'refreshed'
    } catch (error) {
      // 이전 세션의 갱신이 거절된 것으로 새 로그인을 지우지 않는다
      if (store.getVersion() !== version) return 'stale'
      if (isRejected(error)) return 'rejected'
      throw error
    }
  }

  /** 진행 중인 갱신이 끝날 때까지 기다린다. 결과는 보지 않는다 */
  const settle = async (): Promise<void> => {
    await pending?.result.catch(() => undefined)
  }

  const refresh = (): Promise<RefreshResult> => {
    const version = store.getVersion()
    if (pending?.version === version) return pending.result
    // 리프레시 토큰을 겹쳐 쓰지 않게, 이전 세션의 갱신이 남아 있으면 끝난 뒤에 보낸다
    const result = pending === undefined ? run(version) : settle().then(() => run(version))
    const current = { version, result }
    pending = current
    const release = () => {
      if (pending === current) pending = undefined
    }
    void result.then(release, release)
    return result
  }

  return { refresh, settle }
}
