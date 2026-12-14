import type { HttpClient } from '../api/types'

/** 서버 경로의 기본값. 서버가 다르면 한 곳에서 바꾼다 */
export const ASSET_PATH = '/assets'
export const ASSET_AUDIT_PATH = '/asset-audits'

/** 라우터에 등록할 화면 주소 */
export const ASSET_ROUTES = { list: '/assets', detail: '/assets/:id', audits: '/asset-audits' } as const

export const assetDetailRoute = (id: string): string => `${ASSET_ROUTES.list}/${encodeURIComponent(id)}`

export interface AssetConnection {
  client: HttpClient
}
