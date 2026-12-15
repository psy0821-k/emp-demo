import type { setupWorker } from 'msw/browser'
import { classifyRequest, LOGIN_PATH } from './audit-log-logic'
import { appendAuditLog } from './audit-log-store'
import { currentUser } from './auth-logic'
import { API_BASE_URL } from './mock-config'
import { mockStore } from './mock-handler-utils'

const apiPath = (url: string): string =>
  new URL(url).pathname.slice(new URL(API_BASE_URL, window.location.origin).pathname.replace(/\/$/, '').length)

const actorName = async (): Promise<string> => currentUser(await mockStore.load(), Date.now())?.name ?? '알 수 없음'

/** 로그인 요청에서 아이디만 읽는다. 비밀번호는 읽어도 남기지 않는다 */
async function readLoginId(request: Request): Promise<string> {
  const body: unknown = await request.json().catch(() => undefined)
  if (typeof body !== 'object' || body === null || !('loginId' in body)) return '알 수 없음'
  return String(body.loginId).slice(0, 50)
}

/** 목 서버가 답한 요청을 지켜보며 감사 로그를 남긴다. 기능마다 코드를 넣지 않아도 된다 */
export function observeRequests(worker: ReturnType<typeof setupWorker>): void {
  /** 처리하는 쪽이 본문을 읽기 전에 복사해 둔 로그인 아이디 */
  const loginIds = new Map<string, Promise<string>>()

  worker.events.on('request:start', ({ request, requestId }) => {
    if (apiPath(request.url) === LOGIN_PATH) loginIds.set(requestId, readLoginId(request.clone()))
  })
  worker.events.on('response:mocked', ({ request, response, requestId }) => {
    const path = apiPath(request.url)
    const action = classifyRequest(request.method, path, response.status)
    const loginId = loginIds.get(requestId)
    loginIds.delete(requestId)
    if (action === undefined) return
    const at = new Date().toISOString()
    void (loginId ?? actorName()).then((actor) => appendAuditLog({ at, actor, action, target: path }))
  })
}
