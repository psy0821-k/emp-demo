import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { createPartnerApi } from '../services/partner-api'
import { usePartnerConnection } from '../contexts/PartnerContext'
import { PARTNERS_KEY } from '../configs/query-keys'

/** 거래처 한 곳의 변경 이력 캐시 이름. 담당자 등 이력을 남기는 변경이 끝나면 이 이름으로 다시 받는다 */
export const partnerHistoryKey = (partnerId: string) => [...PARTNERS_KEY, 'history', partnerId] as const

/** 거래처 API. 연결이 바뀔 때만 다시 만든다 */
export function usePartnerApi() {
  const { client, basePath } = usePartnerConnection()
  return useMemo(() => createPartnerApi(client, { basePath }), [client, basePath])
}

/** 거래처 한 곳. 화면을 열 때마다 최신을 받는다 */
export function usePartner(id: string) {
  const api = usePartnerApi()
  return useQuery({ queryKey: [...PARTNERS_KEY, 'detail', id], queryFn: ({ signal }) => api.get(id, signal), staleTime: 0 })
}
