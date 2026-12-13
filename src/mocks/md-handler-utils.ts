import { HttpResponse } from 'msw'
import { isValidId } from './md-logic'
import { createMdStore } from './md-store'
import type { MdFailure, MdResult } from './md-types'
import { API_BASE_URL } from './mock-config'
import { errorReply } from './mock-reply'

/** 기준 정보 목 데이터. 브라우저 저장소에 남아 새로고침 뒤에도 이어진다 */
export const mdStore = createMdStore(window.localStorage)

export const mdUrl = (path: string): string => `${API_BASE_URL}${path}`

/** 요청 본문(JSON). 읽지 못하면 undefined이고 검증이 400으로 거절한다 */
export const readBody = (request: Request): Promise<unknown> => request.json().catch(() => undefined)

/** 경로의 id. 허용한 형식이 아니면 undefined(찾을 수 없는 것으로 답한다) */
export function readId(params: Record<string, string | readonly string[] | undefined>, name = 'id'): string | undefined {
  const value = params[name]
  return typeof value === 'string' && isValidId(value) ? value : undefined
}

export const failureReply = (failure: MdFailure) =>
  failure.rowErrors === undefined
    ? errorReply(failure.status, failure.message, failure.fieldErrors)
    : HttpResponse.json({ message: failure.message, rowErrors: failure.rowErrors }, { status: failure.status })

export const notFoundReply = (label: string) => errorReply(404, `${label}을(를) 찾을 수 없습니다.`)

/** 처리가 성공하면 저장하고 값을 돌려주고, 실패하면 서버 규칙의 상태 코드와 문구로 답한다 */
export function replyWith<T>(result: MdResult<T>, status = 200) {
  if (!result.ok) return failureReply(result)
  mdStore.save(result.state)
  return HttpResponse.json(result.value ?? {}, { status })
}

/** 처리가 성공하면 저장하고 본문 없이 204로 답한다 */
export function replyEmpty(result: MdResult<unknown>) {
  if (!result.ok) return failureReply(result)
  mdStore.save(result.state)
  return new HttpResponse(null, { status: 204 })
}
