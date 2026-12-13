import { movementHandler } from './inv-handler-utils'
import { receiveStock } from './inv-logic'

/** 입고 등록. 재고 수량은 여기(서버 역할)에서 이력과 함께 계산한다 */
export const receiveHandlers = [movementHandler('receive', receiveStock)]
