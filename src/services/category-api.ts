import type { HttpClient } from '../types/api-types'
import { DEFAULT_CATEGORIES_PATH, itemPath } from '../configs/item-config'
import { categoryListSchema, categorySchema } from '../types/category-types'
import type { CreateCategoryInput, UpdateCategoryInput } from '../types/category-types'

/** 분류 조회, 등록, 수정. 응답은 검증하고 모양이 다르면 실패한다. 지우지 않고 사용 여부로 폐지한다 */
export function createCategoryApi(client: HttpClient, categoriesPath: string = DEFAULT_CATEGORIES_PATH) {
  return {
    async list(signal?: AbortSignal) {
      return categoryListSchema.parse(await client.get(itemPath(categoriesPath), { signal }))
    },
    /** 요청에는 허용한 값만 담는다 */
    async create(input: CreateCategoryInput) {
      const body: CreateCategoryInput = { name: input.name.trim(), parentId: input.parentId }
      return categorySchema.parse(await client.post(itemPath(categoriesPath), body))
    },
    async update(id: string, input: UpdateCategoryInput) {
      const body: UpdateCategoryInput = { name: input.name.trim() }
      return categorySchema.parse(await client.put(itemPath(categoriesPath, id), body))
    },
  }
}
