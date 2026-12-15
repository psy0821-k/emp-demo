import { parseHrState } from './hr-logic'
import { createSeedHrState } from './hr-seed'
import type { HrState } from './hr-types'

export const HR_STORAGE_KEY = 'emp-mock-hr'

/** localStorage와 같은 모양. 테스트에서는 메모리 구현을 넘긴다 */
export interface HrStorage {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

/** 조직, 직원 목 데이터 저장소. 없거나 깨졌으면 예시 데이터로 시작한다 */
export function createHrStore(storage: HrStorage) {
  return {
    load(): HrState {
      try {
        const raw = storage.getItem(HR_STORAGE_KEY)
        return (raw === null ? undefined : parseHrState(JSON.parse(raw))) ?? createSeedHrState()
      } catch {
        return createSeedHrState()
      }
    },
    save(state: HrState): void {
      try {
        storage.setItem(HR_STORAGE_KEY, JSON.stringify(state))
      } catch {
        // 저장하지 못해도(용량, 사생활 보호 모드) 이번 요청은 처리한다
      }
    },
  }
}
