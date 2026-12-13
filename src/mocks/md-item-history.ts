import type { toItemResponse } from './md-item-logic'
import type { MdResult, MdState } from './md-types'

type ItemView = ReturnType<typeof toItemResponse>

/** 변경 이력 옵션을 고르지 않았을 때: 이력을 남기지 않고 처리 결과를 그대로 돌려준다 */
export const itemHistory = {
  create: (result: MdResult<ItemView>) => result,
  update: (before: MdState, result: MdResult<ItemView>) => (void before, result),
  active: (result: MdResult<ItemView>) => result,
  priceSave: (before: MdState, itemId: string, result: MdResult<undefined>) => (void before, void itemId, result),
  priceDelete: (before: MdState, itemId: string, result: MdResult<undefined>) => (void before, void itemId, result),
  imageSet: (before: MdState, itemId: string, result: MdResult<{ imageUrl: string }>) => (void before, void itemId, result),
  imageRemove: (itemId: string, result: MdResult<undefined>) => (void itemId, result),
}
