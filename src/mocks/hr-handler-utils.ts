import { HttpResponse } from 'msw'
import { trackChanges } from './change-tracker'
import { isValidId } from './hr-logic'
import { createHrStore } from './hr-store'
import type { HrFailure, HrResult } from './hr-types'
import { API_BASE_URL } from './mock-config'
import { errorReply } from './mock-reply'

/** 조직, 직원 목 데이터. 브라우저 저장소에 남아 새로고침 뒤에도 이어진다 */
const store = createHrStore(window.localStorage)

/** 저장할 때 직원의 바뀐 내용을 이력으로 남긴다 */
export const hrStore: typeof store = {
  load: store.load,
  save(state) {
    const before = store.load().employees
    store.save(state)
    trackChanges('employee', before, state.employees, state.departments)
  },
}

export const hrUrl = (path: string): string => `${API_BASE_URL}${path}`

/** 요청 본문(JSON). 읽지 못하면 undefined이고 검증이 400으로 거절한다 */
export const readBody = (request: Request): Promise<unknown> => request.json().catch(() => undefined)

/** 경로의 id. 허용한 형식이 아니면 undefined(찾을 수 없는 것으로 답한다) */
export function readId(params: Record<string, string | readonly string[] | undefined>, name = 'id'): string | undefined {
  const value = params[name]
  return typeof value === 'string' && isValidId(value) ? value : undefined
}

export const failureReply = (failure: HrFailure) => errorReply(failure.status, failure.message, failure.fieldErrors)

export const notFoundReply = (label: string) => errorReply(404, `${label}을(를) 찾을 수 없습니다.`)

/** 처리가 성공하면 저장하고 값을 돌려주고, 실패하면 서버 규칙의 상태 코드와 문구로 답한다 */
export function replyWith<T>(result: HrResult<T>, status = 200) {
  if (!result.ok) return failureReply(result)
  hrStore.save(result.state)
  return HttpResponse.json(result.value ?? {}, { status })
}
