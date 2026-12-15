import { movementHandler } from './inv-handler-utils'
import { releaseStock } from './inv-logic'

/** 출고 등록. 남은 재고보다 많이 나갈 수 없다 */
export const releaseHandlers = [movementHandler('release', releaseStock)]
