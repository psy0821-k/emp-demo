import { isAbortError, NetworkError, TimeoutError } from './api-error'

import { DEFAULT_TIMEOUT_MS } from '../configs/limits'
/**
 * 요청의 시간 제한(ms). 0이면 제한하지 않는다.
 * 요청 옵션, 클라이언트 설정 순으로 우선하고, 둘 다 없으면 업로드는 제한하지 않는다.
 */
export function resolveTimeoutMs(configured: number | undefined, requested: number | undefined, isUpload: boolean): number {
  return requested ?? configured ?? (isUpload ? 0 : DEFAULT_TIMEOUT_MS)
}

/** 호출하는 쪽이 취소한 이유를 계약의 에러로 바꾼다. 취소 사유는 signal.reason에 남아 있다 */
function toCancelError(reason: unknown): unknown {
  if (isAbortError(reason)) return reason
  // AbortSignal.timeout()으로 넘긴 신호
  if (reason instanceof DOMException && reason.name === 'TimeoutError') {
    return new TimeoutError(reason)
  }
  return new DOMException('요청이 취소되었습니다.', 'AbortError')
}

/** 전송 한 번에 쓸 신호를 만든다. 호출하는 쪽의 취소와 시간 제한을 함께 건다 */
export function createRequestSignal(caller: AbortSignal | undefined, timeoutMs: number) {
  const controller = new AbortController()
  let isTimedOut = false
  const abort = () => controller.abort()
  if (caller?.aborted) abort()
  else caller?.addEventListener('abort', abort, { once: true })
  const timer =
    timeoutMs > 0
      ? setTimeout(() => {
          isTimedOut = true
          abort()
        }, timeoutMs)
      : undefined

  return {
    signal: controller.signal,
    /** 전송 실패를 AbortError, TimeoutError, NetworkError 중 하나로 바꾼다 */
    toError(error: unknown): unknown {
      if (caller?.aborted) return toCancelError(caller.reason)
      if (isTimedOut) return new TimeoutError(error)
      return isAbortError(error) ? error : new NetworkError(error)
    },
    dispose() {
      clearTimeout(timer)
      caller?.removeEventListener('abort', abort)
    },
  }
}
