import type { HttpClient } from '../api/types'

/** 서버 경로의 기본값. 서버가 다르면 한 곳에서 바꾼다 */
export const DOCUMENT_PATH = '/documents'

/** 라우터에 등록할 화면 주소 */
export const DOCUMENT_ROUTE = '/documents'

/** 올릴 수 있는 파일. 서버도 같은 규칙으로 검증해야 한다 */
export const MAX_FILE_BYTES = 1024 * 1024
export const ACCEPTED_FILES = '.pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.hwp,.hwpx,.txt,.csv,.zip'

export interface DocumentConnection {
  client: HttpClient
}

const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/

/** 경로에 넣어도 되는 id 형식인지 확인한다 */
export function isSafeId(id: string): boolean {
  return ID_PATTERN.test(id)
}
