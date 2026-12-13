// @security: 액세스 토큰 보관 위치(메모리)
/** 액세스 토큰은 메모리에만 둔다. 새로고침하면 리프레시 쿠키로 다시 받는다 */
export function createTokenStore() {
  let token: string | undefined
  let version = 0
  return {
    get: () => token,
    /** 로그인하거나 비울 때마다 올라간다. 그 전에 시작한 갱신 결과를 버리는 데 쓴다 */
    getVersion: () => version,
    /** 갱신한 토큰을 넣는다. 로그인 세션은 그대로다 */
    set: (next: string) => {
      token = next
    },
    /** 새로 로그인한 토큰을 넣는다 */
    replace: (next: string) => {
      token = next
      version += 1
    },
    clear: () => {
      token = undefined
      version += 1
    },
  }
}

export type TokenStore = ReturnType<typeof createTokenStore>
