import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { useState } from 'react'
import { z } from 'zod'
import { formatHistoryTime } from '../../history/history-format'
import { getTotalPages } from '../../list/page-params'
import { Pagination } from '../../list/pagination'
import { AUDIT_LOG_PATH } from '../../audit-log/audit-log-config'
import { useAuditLogConnection } from '../../audit-log/audit-log-context'
import { useAuditLogText } from '../../audit-log/audit-log-text'
import { useDebounce } from '../../hooks/useDebounce'
import { TableHead } from '../../page-layout/table-head'

const PAGE_SIZE = 20
const COLUMNS = ['time', 'actor', 'action', 'target'] as const

const pageSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      at: z.string(),
      actor: z.string(),
      action: z.enum(['login', 'loginFail', 'create', 'update', 'delete']),
      target: z.string(),
    }),
  ),
  totalCount: z.number().int().nonnegative(),
})

/** 감사 로그: 로그인과 등록·수정·삭제 기록을 작업자와 기간으로 찾는다. 보기만 한다 */
export function AuditLogPage() {
  const text = useAuditLogText()
  const { client } = useAuditLogConnection()
  const [filter, setFilter] = useState({ actor: '', from: '', to: '' })
  const [page, setPage] = useState(1)
  // 입력하는 작업자만 늦추고 기간은 바로 반영한다
  const applied = { ...filter, actor: useDebounce(filter.actor) }
  const logs = useQuery({
    queryKey: ['audit-logs', applied, page],
    queryFn: async ({ signal }) => {
      const query = Object.fromEntries(Object.entries(applied).filter(([, value]) => value !== ''))
      return pageSchema.parse(await client.get(AUDIT_LOG_PATH, { query: { ...query, page, size: PAGE_SIZE }, signal }))
    },
    staleTime: 0,
    placeholderData: keepPreviousData,
  })
  const change = (next: Partial<typeof filter>) => {
    setFilter((current) => ({ ...current, ...next }))
    setPage(1)
  }
  const totalPages = logs.data === undefined ? 0 : (getTotalPages(logs.data.totalCount, PAGE_SIZE) ?? 0)

  return (
    <section aria-labelledby="audit-log-title">
      <PageHeader titleId="audit-log-title" title={text('pageTitle')} />
      <div className="emp-toolbar">
        <label>
          {text('actor')}{' '}
          <input type="search" maxLength={50} value={filter.actor} onChange={(event) => change({ actor: event.target.value })} />
        </label>
        <label>
          {text('from')} <input type="date" value={filter.from} onChange={(event) => change({ from: event.target.value })} />
        </label>
        <label>
          {text('to')} <input type="date" value={filter.to} onChange={(event) => change({ to: event.target.value })} />
        </label>
      </div>
      {logs.isPending && <p role="status">{text('loading')}</p>}
      {logs.isError && <p role="alert">{text('loadFailed')}</p>}
      {logs.data?.totalCount === 0 && <p className="emp-empty">{text('empty')}</p>}
      {logs.data !== undefined && logs.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table aria-busy={logs.isPlaceholderData}>
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {logs.data.items.map((entry) => (
                <tr key={entry.id}>
                  <td>{formatHistoryTime(entry.at)}</td>
                  <td>{entry.actor}</td>
                  <td>{text(entry.action)}</td>
                  <td>{entry.target}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}
    </section>
  )
}
