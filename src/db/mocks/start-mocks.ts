import { isMockEnabled } from './mock-config'

/** 개발 모드에서만 main.tsx가 부른다. 목 서버를 켜고, 모르는 요청은 그대로 서버로 보낸다. 요청 내용(비밀번호)이 콘솔에 남지 않게 로그를 끈다 */
export async function startMocks(): Promise<void> {
  if (!isMockEnabled()) return
  const { worker } = await import('./browser')
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true })
}
