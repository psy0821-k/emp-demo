import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { createAssetApi } from '../services/asset-api'
import { useAssetConnection } from '../contexts/AssetContext'
import { useAssetText } from '../locales/asset-text'
import { useMessageAction } from './useMessageAction'
import { ASSET_KEY } from '../configs/query-keys'

/** 자산 API. 연결이 바뀔 때만 다시 만든다 */
export function useAssetApi() {
  const { client } = useAssetConnection()
  return useMemo(() => createAssetApi(client), [client])
}

/** 부서와 담당자 선택지 */
export function useAssetOptions() {
  const api = useAssetApi()
  return useQuery({ queryKey: [...ASSET_KEY, 'options'], queryFn: ({ signal }) => api.options(signal) })
}

/** 자산을 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useAssetAction() {
  const text = useAssetText()
  return useMessageAction({ saved: text('saved'), failed: text('actionFailed'), queryKey: ASSET_KEY })
}
