import type { ApiText, ApiTextKey } from './api-text-keys'

const MESSAGES: Record<ApiTextKey, string> = {
  badRequest: '잘못된 요청입니다. 입력한 내용을 확인해 주세요.',
  unauthorized: '인증이 만료되었습니다. 다시 로그인해 주세요.',
  forbidden: '접근 권한이 없습니다.',
  notFound: '요청한 정보를 찾을 수 없습니다.',
  tooManyRequests: '요청이 많습니다. 잠시 후 다시 시도해 주세요.',
  serverError: '서버에 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.',
  requestFailed: '요청이 실패했습니다. ({status})',
  network: '네트워크에 연결할 수 없습니다.',
  timeout: '요청 시간이 초과되었습니다. 잠시 후 다시 시도해 주세요.',
}

/** API 오류 문구 */
export const apiText: ApiText = (key, values) => MESSAGES[key].replace('{status}', String(values?.status))
