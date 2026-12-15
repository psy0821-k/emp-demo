import type { HttpClient } from '../types/api-types'
import { DEFAULT_UNITS_PATH, itemPath } from '../configs/item-config'
import { unitListSchema, unitSchema } from '../types/unit-types'

/** 단위 조회, 등록. 응답은 검증하고 모양이 다르면 실패한다. 지우지 않고 사용 여부로 폐지한다 */
export function createUnitApi(client: HttpClient, unitsPath: string = DEFAULT_UNITS_PATH) {
  return {
    async list(signal?: AbortSignal) {
      return unitListSchema.parse(await client.get(itemPath(unitsPath), { signal }))
    },
    async create(name: string) {
      return unitSchema.parse(await client.post(itemPath(unitsPath), { name: name.trim() }))
    },
  }
}
