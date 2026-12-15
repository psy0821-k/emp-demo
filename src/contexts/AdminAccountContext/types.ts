import type { HttpClient } from '../../api/types'
import type { AdminAccountApiOptions } from '../../admin-account/admin-account-config'

/** 관리자 계정 화면이 쓰는 서버 연결 */
export interface AdminAccountConnection extends AdminAccountApiOptions {
  client: HttpClient
}
