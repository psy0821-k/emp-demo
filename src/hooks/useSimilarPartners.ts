import { useQuery } from '@tanstack/react-query'
import { findSimilarPartners, normalizePartnerName, searchKeywordOf } from '../partner/partner-name'
import { useDebounce } from './useDebounce'
import { usePartnerApi } from './usePartners'
import { PARTNERS_KEY } from '../configs/query-keys'

/** 후보로 받을 최대 건수. 같은 이름이 이보다 많이 있을 일은 드물다 */
const CANDIDATE_SIZE = 50

/**
 * 입력한 상호와 같은 이름의 거래처(폐지한 것 포함). 입력이 멈춘 뒤 서버에 `q`(이름의 첫 단어)로 후보를 물어 화면에서 이름을 비교한다.
 * 확인은 참고용이라 조회가 실패하면 빈 목록이며 등록을 막지 않는다(사업자등록번호 중복은 서버가 막는다).
 */
export function useSimilarPartners(name: string, selfId?: string) {
  const api = usePartnerApi()
  const debounced = useDebounce(name)

  const keyword = searchKeywordOf(debounced)
  const enabled = normalizePartnerName(debounced) !== ''
  const result = useQuery({
    queryKey: [...PARTNERS_KEY, 'similar', keyword],
    queryFn: ({ signal }) => api.list({ q: keyword, size: CANDIDATE_SIZE }, signal),
    enabled,
    retry: false,
    staleTime: 0,
  })

  if (!enabled || !result.isSuccess) return []
  return findSimilarPartners(result.data.items, debounced, selfId)
}
