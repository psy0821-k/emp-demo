import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { Link, useSearchParams } from 'react-router'
import { z } from 'zod'
import { SEARCH_PATH } from '../../global-search/global-search-config'
import { useSearchConnection } from '../../global-search/global-search-context'
import { useGlobalSearchText } from '../../global-search/global-search-text'

const TYPES = ['employee', 'patient', 'partner', 'item', 'asset', 'document'] as const

const resultSchema = z.object({
  items: z.array(
    z.object({
      type: z.enum(TYPES),
      id: z.string(),
      title: z.string(),
      detail: z.string(),
      route: z.string(),
      // 앱 안의 주소만 연다
      link: z.string().regex(/^\/(?!\/)/),
    }),
  ),
})

/** 통합검색 결과. `canSee`가 거절하는 화면의 결과는 숨긴다(서버도 권한으로 걸러야 한다) */
export function SearchPage({ canSee }: { canSee: (route: string) => boolean }) {
  const text = useGlobalSearchText()
  const { client } = useSearchConnection()
  const [params] = useSearchParams()
  const keyword = (params.get('q') ?? '').trim()
  const search = useQuery({
    queryKey: ['global-search', keyword],
    queryFn: async ({ signal }) => resultSchema.parse(await client.get(SEARCH_PATH, { query: { q: keyword }, signal })),
    enabled: keyword !== '',
  })
  const items = search.data?.items.filter((item) => canSee(item.route)) ?? []

  return (
    <section aria-labelledby="search-title">
      <PageHeader titleId="search-title" title={text('pageTitle')} />
      {keyword === '' && <p className="emp-empty">{text('guide')}</p>}
      {search.isLoading && <p role="status">{text('loading')}</p>}
      {search.isError && <p role="alert">{text('loadFailed')}</p>}
      {search.data !== undefined && items.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {TYPES.map((type) => {
        const rows = items.filter((item) => item.type === type)
        if (rows.length === 0) return null
        return (
          <div key={type} className="emp-panel emp-result-group">
            <h3>
              {text(type)} ({rows.length})
            </h3>
            <ul className="emp-row-list">
              {rows.map((row) => (
                <li key={row.id}>
                  <Link to={row.link}>{row.title}</Link>
                  <small>{row.detail}</small>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </section>
  )
}
