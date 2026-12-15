import { isValidDateText, isValidId } from './md-logic'
import { createSeedMdState } from './md-seed'
import { MD_STATE_VERSION } from './md-types'
import type { MdState } from './md-types'
import { isRecord } from './mock-values'

export const MD_STORAGE_KEY = 'emp-mock-master-data'

/** localStorage와 같은 모양. 테스트에서는 메모리 구현을 넘긴다 */
export interface MdStorage {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
}

const ARRAYS = ['partners', 'contacts', 'categories', 'units', 'items', 'prices', 'history'] as const
const COUNTERS = ['nextPartner', 'nextContact', 'nextItem', 'nextCategory', 'nextUnit', 'nextHistory'] as const

/** 저장된 값이 우리가 만든 모양인지 확인한다. 아니면 undefined(예시 데이터로 다시 시작한다) */
export function parseMdState(raw: unknown): MdState | undefined {
  if (!isRecord(raw) || raw['version'] !== MD_STATE_VERSION) return undefined
  if (!COUNTERS.every((key) => typeof raw[key] === 'number')) return undefined
  const rows = ARRAYS.map((key) => raw[key])
  if (!rows.every(Array.isArray)) return undefined
  // 한 줄 한 줄은 id 형식만 확인한다(나머지는 우리가 쓴 값이다)
  // 단가(5번째)는 id가 없어 아래에서 따로 확인한다
  const identified = [...rows.slice(0, 5), rows[6] ?? []].flat()
  if (!identified.every((row) => isRecord(row) && typeof row['id'] === 'string' && isValidId(row['id']))) return undefined
  // 단가는 적용 시작일이 맞는 날짜여야 한다(이전 형식이면 예시로 다시 시작한다)
  if (!(rows[5] ?? []).every((row) => isRecord(row) && typeof row['startDate'] === 'string' && isValidDateText(row['startDate'])))
    return undefined
  return raw as unknown as MdState
}

/** 기준 정보 목 데이터 저장소. 없거나 깨졌으면 예시 데이터로 시작한다 */
export function createMdStore(storage: MdStorage) {
  return {
    load(): MdState {
      try {
        const raw = storage.getItem(MD_STORAGE_KEY)
        return (raw === null ? undefined : parseMdState(JSON.parse(raw))) ?? createSeedMdState()
      } catch {
        return createSeedMdState()
      }
    },
    save(state: MdState): void {
      try {
        storage.setItem(MD_STORAGE_KEY, JSON.stringify(state))
      } catch {
        // 저장하지 못해도(용량, 사생활 보호 모드) 이번 요청은 처리한다
      }
    },
  }
}
