import { movementHandler } from './inv-handler-utils'
import { transferStock } from './inv-logic'

/** 재고 이동 */
export const transferHandlers = [movementHandler('transfer', transferStock)]
