import { useSearchParams } from 'react-router'
import { changeConditions } from '../list-query/conditions'
import type { ConditionUpdate } from '../list-query/conditions'

/** push는 새 방문 기록을 만들고, replace는 현재 기록을 바꾼다 */
export type HistoryMode = 'push' | 'replace'

/**
 * URL Search Params에 담긴 검색, 필터 조건을 읽고 바꾼다.
 * 목록이 무거우면 라우터의 화면 갱신이 늦어지므로, 바꿀 때는 params가 아니라 브라우저의 최신 주소를 기준으로 한다.
 * 그래서 BrowserRouter처럼 주소창의 쿼리를 쓰는 라우터가 필요하다(HashRouter, MemoryRouter는 지원하지 않는다).
 */
export function useUrlConditions() {
  const [params, setParams] = useSearchParams()

  const apply = (update: ConditionUpdate, history: HistoryMode = 'push') => {
    const next = changeConditions(new URLSearchParams(window.location.search), update)
    if (next !== undefined) setParams(next, { replace: history === 'replace' })
  }

  return { params, apply }
}
