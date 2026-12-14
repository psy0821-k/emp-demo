import type { MdContact, MdPartner, MdResult, MdState } from './md-types'

/** 변경 이력 옵션을 고르지 않았을 때: 이력을 남기지 않고 처리 결과를 그대로 돌려준다 */
export const partnerHistory = {
  create: (result: MdResult<MdPartner>) => result,
  update: (before: MdState, result: MdResult<MdPartner>) => (void before, result),
  active: (result: MdResult<MdPartner>) => result,
  contactAdd: (result: MdResult<MdContact>) => result,
  contactUpdate: (before: MdState, result: MdResult<MdContact>) => (void before, result),
  contactDelete: (before: MdState, partnerId: string, contactId: string, result: MdResult<undefined>) => (
    void before,
    void partnerId,
    void contactId,
    result
  ),
}
