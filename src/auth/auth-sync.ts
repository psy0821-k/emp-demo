import type { AuthAction, AuthSession } from '../contexts/AuthContext'

const CHANNEL_NAME = 'auth-sync'

/** 로그인한 사용자가 바뀌거나 로그아웃될 때 부른다. 이전 사용자의 캐시를 지우는 데 쓴다 */
export function onUserChange(session: AuthSession, handler: () => void): () => void {
  let userId = session.getState().user?.id
  return session.subscribe(() => {
    const nextId = session.getState().user?.id
    if (userId !== undefined && userId !== nextId) handler()
    userId = nextId
  })
}

/** 다른 탭의 로그인, 로그아웃을 반영하고, 화면으로 돌아올 때 로그인 상태를 다시 확인한다 */
export function syncAuthSession(session: AuthSession): () => void {
  const channel = typeof BroadcastChannel === 'undefined' ? undefined : new BroadcastChannel(CHANNEL_NAME)

  // 사용자의 동작만 알린다. 받은 알림을 반영한 결과까지 알리면 탭끼리 끝없이 주고받을 수 있다
  const unsubscribe = session.onAction((action) => channel?.postMessage(action))

  if (channel !== undefined) {
    channel.onmessage = ({ data }: MessageEvent<AuthAction>) => {
      if (data.type === 'logout') return void session.forget()
      // 로그인은 메시지를 믿지 않고 서버에 다시 확인한다
      const currentId = session.getState().user?.id
      void session.revalidate({
        accountChanged: currentId !== undefined && currentId !== data.userId,
      })
    }
  }

  const checkOnReturn = () => {
    // 로그아웃한 탭은 다시 확인하지 않는다. 서버 로그아웃이 실패했으면 다시 로그인되기 때문이다
    if (document.visibilityState !== 'visible' || session.getState().status === 'anonymous') return
    void session.revalidate()
  }
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', checkOnReturn)

  return () => {
    unsubscribe()
    channel?.close()
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', checkOnReturn)
    }
  }
}
