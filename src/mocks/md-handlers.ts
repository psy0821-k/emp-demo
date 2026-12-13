import { partnerHandlers } from './md-partner-handlers'
import { itemHandlers } from './md-item-handlers'
import { categoryHandlers } from './md-category-handlers'
import { unitHandlers } from './md-unit-handlers'

/** 거래처, 품목의 목 서버. 실제 서버로 바꿀 때는 이 파일과 handlers.ts의 연결(슬롯으로 들어간 두 줄)을 지운다 */
export const mdHandlers = [
  ...partnerHandlers,
  ...itemHandlers,
  ...categoryHandlers,
  ...unitHandlers,
]
