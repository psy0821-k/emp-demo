/** 지원하는 HTTP 메서드 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

type QueryValue = string | number | boolean

/** 쿼리 문자열로 보낼 값. undefined인 항목은 생략하고, 배열은 같은 이름을 반복해 보낸다 */
export type QueryParams = Record<string, QueryValue | readonly QueryValue[] | undefined>

/** 요청 한 건에 적용하는 옵션 */
export interface RequestOptions {
  /** 요청 취소 신호. TanStack Query의 queryFn이 받은 signal을 그대로 넘긴다 */
  signal?: AbortSignal | undefined
  headers?: HeadersInit | undefined
  query?: QueryParams | undefined
  /** 시간 제한(ms). 0이면 제한하지 않는다 */
  timeoutMs?: number | undefined
  /** 401을 받아도 onUnauthorized를 부르지 않는다. 로그인, 토큰 갱신 요청에 쓴다 */
  skipAuthRefresh?: boolean | undefined
  /** 본문 전송 진행률(0~1). axios 클라이언트이거나 파일 업로드 기능을 함께 생성한 경우에 부른다 */
  onUploadProgress?: ((ratio: number) => void) | undefined
}

/** 오류 응답을 화면에서 쓰는 형태로 바꾼 결과 */
export interface ParsedApiError {
  message: string
  /** 서버가 보낸 오류 코드 */
  code?: string | undefined
  /** 필드 이름별 첫 번째 오류 문구 */
  fieldErrors?: Record<string, string> | undefined
}

export type ParseErrorBody = (status: number, body: unknown) => ParsedApiError

/** getHeaders가 받는 요청 정보 */
export interface RequestInfoForHeaders {
  method: HttpMethod
  path: string
}

export interface HttpClientConfig {
  /** API 기본 주소 (예: 'https://example.com/api' 또는 '/api') */
  baseUrl: string
  /** 요청마다 붙일 공통 헤더(예: 인증 토큰). 요청 시점마다 호출한다 */
  getHeaders?: ((request: RequestInfoForHeaders) => HeadersInit | Promise<HeadersInit>) | undefined
  /** 요청 시간 제한(ms). 기본 30초이며 업로드(FormData)는 기본 제한이 없다. 0이면 제한하지 않는다 */
  timeoutMs?: number | undefined
  /** 쿠키 포함 여부 */
  credentials?: 'omit' | 'same-origin' | 'include' | undefined
  /** 401을 받았을 때의 처리. 'retry'면 원래 요청을 한 번만 다시 보낸다. 던지면 그 에러가 전달된다 */
  onUnauthorized?: (() => Promise<'retry' | 'fail'>) | undefined
  /** 다시 보낸 요청도 401일 때 부른다 */
  onRetryUnauthorized?: (() => void) | undefined
  /**
   * 로그인 세션의 번호. 로그인, 로그아웃, 계정 전환 때 바뀌고 토큰 갱신에는 그대로다.
   * 요청을 보낸 뒤 번호가 바뀌었으면 그 401로는 갱신, 재시도, 만료 처리를 하지 않는다
   */
  getSessionVersion?: (() => number) | undefined
  /** 오류 응답 형식이 기본과 다를 때 교체한다 */
  parseErrorBody?: ParseErrorBody | undefined
}

/** 응답 타입은 호출하는 쪽이 제네릭으로 지정한다. 런타임 검증은 하지 않는다 */
export interface HttpClient {
  get<TResponse>(path: string, options?: RequestOptions): Promise<TResponse>
  post<TResponse>(path: string, body?: unknown, options?: RequestOptions): Promise<TResponse>
  put<TResponse>(path: string, body?: unknown, options?: RequestOptions): Promise<TResponse>
  patch<TResponse>(path: string, body?: unknown, options?: RequestOptions): Promise<TResponse>
  delete<TResponse>(path: string, options?: RequestOptions): Promise<TResponse>
}
