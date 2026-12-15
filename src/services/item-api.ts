import type { HttpClient, QueryParams } from '../types/api-types'
import { itemPath } from '../configs/item-config'
import type { ItemApiOptions } from '../configs/item-config'
import { ITEM_FIELDS } from '../types/item-field-types'
import { toRequestBody } from '../utils/item-schema'
import { itemPageSchema, itemSchema } from '../types/item-types'
import type { ItemValues } from '../types/item-types'

/** 품목 조회, 등록, 수정, 사용 여부 변경. 응답은 검증하고 모양이 다르면 실패한다 */
export function createItemApi(client: HttpClient, options: ItemApiOptions = {}) {
  const { basePath } = options
  return {
    async list(query: QueryParams, signal?: AbortSignal) {
      return itemPageSchema.parse(await client.get(itemPath(basePath), { query, signal }))
    },
    async get(id: string, signal?: AbortSignal) {
      return itemSchema.parse(await client.get(itemPath(basePath, id), { signal }))
    },
    /** 요청에는 항목 정의에 있는 값만 담는다. 품목 코드는 서버가 정해 응답으로 돌려준다 */
    async create(values: ItemValues) {
      return itemSchema.parse(await client.post(itemPath(basePath), toRequestBody(ITEM_FIELDS, values)))
    },
    async update(id: string, values: ItemValues) {
      return itemSchema.parse(await client.put(itemPath(basePath, id), toRequestBody(ITEM_FIELDS, values)))
    },
    /** 폐지하거나 다시 사용한다. 지우지 않고 사용 여부만 바꾼다 */
    async setActive(id: string, active: boolean) {
      return itemSchema.parse(await client.put(itemPath(basePath, id, 'active'), { active }))
    },
  }
}
