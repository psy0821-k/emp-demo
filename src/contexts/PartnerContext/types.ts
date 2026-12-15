import type { HttpClient } from '../../types/api-types'
import type { PartnerApiOptions } from '../../configs/partner-config'

/** 거래처 화면이 쓰는 서버 연결 */
export interface PartnerConnection extends PartnerApiOptions {
  client: HttpClient
}
