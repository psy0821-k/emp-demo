import { z } from 'zod'
import { MOCK_STATE_VERSION, createSeedState } from './mock-state'
import type { MockState } from './mock-state'

/** localStorage와 같은 모양. 테스트에서는 메모리 구현을 넘긴다 */
export interface KeyValueStorage {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem: (key: string) => void
}

export const MOCK_STORAGE_KEY = 'emp-mock-state'

const stateSchema = z.object({
  version: z.literal(MOCK_STATE_VERSION),
  users: z.array(
    z.object({
      id: z.string(),
      loginId: z.string(),
      name: z.string(),
      salt: z.string(),
      passwordHash: z.string(),
      role: z.object({ id: z.string(), name: z.string() }).optional(),
      email: z.string().optional(),
      locked: z.boolean().optional(),
      lastLoginAt: z.string().optional(),
      logins: z.array(z.string()).optional(),
    }),
  ),
  signedIn: z.object({ userId: z.string(), expiresAt: z.number() }).nullable(),
})

function parseState(raw: string | null): MockState | undefined {
  if (raw === null) return undefined
  try {
    const result = stateSchema.safeParse(JSON.parse(raw))
    return result.success ? (result.data as MockState) : undefined
  } catch {
    return undefined
  }
}

export interface MockStore {
  load: () => Promise<MockState>
  save: (state: MockState) => void
  /** 가입한 계정과 로그인 상태를 지우고 처음 상태로 되돌린다 */
  reset: () => Promise<MockState>
}

export function createMockStore(storage: KeyValueStorage): MockStore {
  const save = (state: MockState) => storage.setItem(MOCK_STORAGE_KEY, JSON.stringify(state))
  return {
    load: async () => {
      const stored = parseState(storage.getItem(MOCK_STORAGE_KEY))
      if (stored !== undefined) return stored
      const seed = await createSeedState()
      save(seed)
      return seed
    },
    save,
    reset: async () => {
      const seed = await createSeedState()
      save(seed)
      return seed
    },
  }
}
