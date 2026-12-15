import { useSearchParams } from 'react-router'
import { changePageParams, readPage, readSize } from '../utils/page-params'
import type { PageChanges } from '../utils/page-params'
import type { PageSizeConfig } from '../configs/page-size-config'

/**
 * URL Search Params의 page, size를 읽고 바꾼다.
 * 바꿀 때는 라우터의 params가 아니라 브라우저의 최신 주소를 기준으로 한다(목록이 무거우면 화면 갱신이 늦다).
 * 그래서 BrowserRouter처럼 주소창의 쿼리를 쓰는 라우터가 필요하다(HashRouter, MemoryRouter는 지원하지 않는다).
 */
export function usePageParams(config: PageSizeConfig) {
  const [params, setParams] = useSearchParams()
  const latest = () => new URLSearchParams(window.location.search)

  const apply = (changes: PageChanges, replace: boolean) => {
    const next = changePageParams(latest(), changes, config)
    if (next !== undefined) setParams(next, { replace })
  }

  return {
    page: readPage(params),
    size: readSize(params, config),
    setPage: (page: number) => apply({ page }, false),
    setSize: (size: number) => apply({ size }, false),
    /**
     * 없는 페이지를 바로잡는다. 화면이 아직 따라가지 못한 주소(조건이 바뀌었거나 다른 페이지)면 아무것도 하지 않는다.
     * 화면이 갱신되면 다시 판단한다
     */
    correctPage: (to: number) => {
      if (latest().toString() === params.toString()) apply({ page: to }, true)
    },
  }
}
