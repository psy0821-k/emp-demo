import { createContext, useContext } from 'react'
import type { AssetConnection } from './asset-config'

/** 자산 화면이 쓰는 API 클라이언트 */
export const AssetClientContext = createContext<AssetConnection | null>(null)

export function useAssetConnection(): AssetConnection {
  const connection = useContext(AssetClientContext)
  if (connection === null) throw new Error('자산 화면은 AssetClientContext.Provider 안에서 써야 합니다.')
  return connection
}
