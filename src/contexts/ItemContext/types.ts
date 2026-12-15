import type { HttpClient } from '../../types/api-types'
import type { ItemApiOptions } from '../../configs/item-config'

/** 품목 화면이 쓰는 서버 연결 */
export interface ItemConnection extends ItemApiOptions {
  client: HttpClient
  /** 분류 선택이 쓰는 서버 경로. 서버가 다르면 한 곳에서 바꾼다 */
  categoriesPath?: string | undefined
  /** 단위 선택이 쓰는 서버 경로 */
  unitsPath?: string | undefined
}
