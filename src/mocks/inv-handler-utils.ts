import { http, HttpResponse } from 'msw'
import { createSeedInvState, INV_STATE_VERSION } from './inv-logic'
import type { InvRefs, InvResult, InvState } from './inv-logic'
import { mdStore, mdUrl } from './md-handler-utils'
import { errorReply } from './mock-reply'
import { isRecord, readJson as readBody } from './mock-values'

const STORAGE_KEY = 'emp-mock-inventory'

/** 품목과 거래처는 기준 정보 목 데이터를 그대로 쓴다 */
export function readRefs(): InvRefs {
  const { items, partners } = mdStore.load()
  return { items, partners }
}

function isInvState(raw: unknown): raw is InvState {
  return (
    isRecord(raw) &&
    raw['version'] === INV_STATE_VERSION &&
    typeof raw['nextId'] === 'number' &&
    isRecord(raw['safety']) &&
    ['warehouses', 'stocks', 'movements', 'orders', 'salesOrders', 'sales'].every((key) => Array.isArray(raw[key]))
  )
}

/** 저장된 재고. 없거나 깨졌으면 예시 데이터로 시작한다 */
export function loadInvState(): InvState {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (isInvState(raw)) return raw
  } catch {
    // 읽지 못하면 예시 데이터를 쓴다
  }
  return createSeedInvState(readRefs())
}

export function saveInvState(state: InvState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // 저장하지 못해도 이번 요청은 처리한다
  }
}

/** 처리가 성공하면 저장하고 값을 돌려주고, 실패하면 상태 코드와 문구로 답한다 */
export function replyInv<T>(result: InvResult<T>, status = 200) {
  if (!result.ok) return errorReply(result.status, result.message)
  saveInvState(result.state)
  return result.value === null ? new HttpResponse(null, { status: 204 }) : HttpResponse.json(result.value as object, { status })
}

/**
 * 입고, 출고, 이동, 조정은 같은 주소(POST /stock-movements)를 쓴다.
 * 자기 유형이 아니면 아무것도 답하지 않아 다음 핸들러가 받는다.
 */
export function movementHandler(
  type: string,
  apply: (state: InvState, refs: InvRefs, body: unknown) => InvResult<null>,
) {
  return http.post(mdUrl('/stock-movements'), async ({ request }) => {
    const body = await readBody(request.clone())
    if (!isRecord(body) || body['type'] !== type) return undefined
    return replyInv(apply(loadInvState(), readRefs(), body), 201)
  })
}
