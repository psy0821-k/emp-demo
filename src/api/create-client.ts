import { ApiError } from './api-error'
import { localizeError } from './localize-error'
import { parseErrorBody, readErrorCode } from './parse-error-body'
import { serializeBody } from './request-body'
import { createRequestSignal, resolveTimeoutMs } from './request-signal'
import { buildUrl } from './request-url'
import { getStatusMessage } from './status-message'
import type {
  HttpClient,
  HttpClientConfig,
  HttpMethod,
  ParsedApiError,
  RequestOptions,
} from './types'

/** 전송 계층에 넘기는, 조립이 끝난 요청 */
export interface TransportRequest {
  url: string
  method: HttpMethod
  headers: Headers
  body: string | FormData | undefined
  credentials: HttpClientConfig['credentials']
  signal: AbortSignal
  onUploadProgress?: RequestOptions['onUploadProgress'] | undefined
}

/** 전송 계층이 돌려주는, 해석하기 전의 응답 */
export interface TransportResponse {
  status: number
  contentType: string
  text: string
}

/** 요청을 실제로 보낸다. 상태 코드와 관계없이 응답을 돌려주고, 응답을 받지 못하면 던진다 */
export type Transport = (request: TransportRequest) => Promise<TransportResponse>

/** 공통 헤더 → 요청별 헤더 순으로 합치고, JSON 본문이면 Content-Type을 기본으로 붙인다 */
async function buildHeaders(
  config: HttpClientConfig,
  method: HttpMethod,
  path: string,
  options: RequestOptions,
  isJsonBody: boolean,
): Promise<Headers> {
  const headers = new Headers(await config.getHeaders?.({ method, path }))
  new Headers(options.headers).forEach((value, key) => headers.set(key, value))
  if (isJsonBody && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  return headers
}

/** 빈 본문은 undefined, JSON은 파싱, 그 외(깨진 JSON 포함)는 문자열로 돌려준다 */
function parseText(text: string, contentType: string): unknown {
  if (text === '') return undefined
  if (!/[/+]json/.test(contentType)) return text
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

/** 서버 오류의 문구에는 내부 정보가 섞일 수 있어 화면용 문구로 바꾼다. 원문은 body에 남는다 */
function readParsedError(config: HttpClientConfig, status: number, payload: unknown): ParsedApiError {
  if (status >= 500) return { message: getStatusMessage(status), code: readErrorCode(payload) }
  try {
    return (config.parseErrorBody ?? parseErrorBody)(status, payload)
  } catch {
    // 사용자 변환 함수가 실패해도 상태 코드는 잃지 않는다
    return parseErrorBody(status, payload)
  }
}

function toParsedError(config: HttpClientConfig, status: number, payload: unknown): ParsedApiError {
  return localizeError(status, readParsedError(config, status, payload))
}

/** 전송 방식과 무관한 클라이언트 규칙(요청 조립, 401 재시도, 오류 변환)을 적용한다 */
export function createClient(config: HttpClientConfig, transport: Transport): HttpClient {
  async function send(
    method: HttpMethod,
    path: string,
    body: unknown,
    options: RequestOptions,
  ): Promise<{ status: number; payload: unknown }> {
    // 잘못된 경로와 본문은 헤더(토큰)를 만들기 전에 막는다. 전송 실패가 아니므로 그대로 던진다
    const url = buildUrl(config.baseUrl, path, options.query)
    // FormData는 브라우저가 경계값이 포함된 Content-Type을 붙인다
    const serialized = serializeBody(body)
    const isUpload = serialized instanceof FormData
    const headers = await buildHeaders(config, method, path, options, typeof serialized === 'string')
    const timeoutMs = resolveTimeoutMs(config.timeoutMs, options.timeoutMs, isUpload)
    const requestSignal = createRequestSignal(options.signal, timeoutMs)
    try {
      const response = await transport({
        url,
        method,
        headers,
        body: serialized,
        credentials: config.credentials,
        signal: requestSignal.signal,
        onUploadProgress: options.onUploadProgress,
      })
      return { status: response.status, payload: parseText(response.text, response.contentType) }
    } catch (error) {
      throw requestSignal.toError(error)
    } finally {
      requestSignal.dispose()
    }
  }

  async function request<TResponse>(
    method: HttpMethod,
    path: string,
    body: unknown,
    options: RequestOptions = {},
  ): Promise<TResponse> {
    const version = config.getSessionVersion?.()
    // 이전 로그인 세션의 요청은 지금 세션의 토큰으로 다시 보내거나 지금 세션을 만료시키지 않는다
    const isSameSession = () => config.getSessionVersion?.() === version
    let result = await send(method, path, body, options)

    if (result.status === 401 && options.skipAuthRefresh !== true && isSameSession()) {
      // 재시도는 요청당 한 번뿐이다. 갱신하는 동안 세션이 바뀌었으면 보내지 않는다
      if ((await config.onUnauthorized?.()) === 'retry' && isSameSession()) {
        result = await send(method, path, body, options)
        if (result.status === 401 && isSameSession()) config.onRetryUnauthorized?.()
      }
    }

    const { status, payload } = result
    if (status < 200 || status >= 300) {
      throw new ApiError(status, payload, toParsedError(config, status, payload))
    }
    return payload as TResponse
  }

  return {
    get: <TResponse>(path: string, options?: RequestOptions) =>
      request<TResponse>('GET', path, undefined, options),
    post: <TResponse>(path: string, body?: unknown, options?: RequestOptions) =>
      request<TResponse>('POST', path, body, options),
    put: <TResponse>(path: string, body?: unknown, options?: RequestOptions) =>
      request<TResponse>('PUT', path, body, options),
    patch: <TResponse>(path: string, body?: unknown, options?: RequestOptions) =>
      request<TResponse>('PATCH', path, body, options),
    delete: <TResponse>(path: string, options?: RequestOptions) =>
      request<TResponse>('DELETE', path, undefined, options),
  }
}
