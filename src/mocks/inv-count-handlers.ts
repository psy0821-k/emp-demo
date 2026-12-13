import { movementHandler } from './inv-handler-utils'
import { countStock } from './inv-logic'

/** 재고 실사 확정 */
export const countHandlers = [movementHandler('adjust', countStock)]
