import { errorReply } from './mock-reply'
import { createMockStore } from './mock-store'
import type { MockState } from './mock-state'

export const mockStore = createMockStore(window.localStorage)

export { errorReply }

export const unauthorizedReply = () => errorReply(401, '로그인이 필요합니다.')

/** 상태를 바꾸는 핸들러가 불러 저장까지 한다 */
export async function update(change: (state: MockState) => MockState | Promise<MockState>): Promise<MockState> {
  const next = await change(await mockStore.load())
  mockStore.save(next)
  return next
}

export const createUserId = (): string => `u-${crypto.randomUUID()}`
