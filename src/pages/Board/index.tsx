import { formatDay } from '../../utils/format-region'
import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../components/Badge'
import { useState } from 'react'
import { Link } from 'react-router'
import { BOARD_ROUTES } from '../../configs/board-config'
import { useBoardText } from '../../locales/board-text'
import { PostForm } from '../../components/Board'
import { useBoardAction, useBoardApi } from '../../hooks/useBoard'
import { useLiveSearch } from '../../hooks/useLiveSearch'
import { TableHead } from '../../components/TableHead'
import { BOARD_KEY } from '../../configs/query-keys'

const COLUMNS = ['title', 'author', 'date', 'comments'] as const

/** 글 목록, 검색, 글쓰기. 글은 로그인한 사람이면 누구나 쓴다 */
export function BoardPage() {
  const text = useBoardText()
  const api = useBoardApi()
  const [keyword, setKeyword] = useState('')
  const list = useQuery({ queryKey: [...BOARD_KEY, 'list', keyword], queryFn: ({ signal }) => api.list(keyword, signal) })
  const action = useBoardAction()
  const search = useLiveSearch(keyword, setKeyword)

  return (
    <section aria-labelledby="board-title">
      <PageHeader titleId="board-title" title={text('pageTitle')} />
      <PostForm
        heading={text('write')}
        initial={{ title: '', body: '' }}
        disabled={action.isPending}
        onSubmit={(values, reset) => action.run(() => api.add(values), reset)}
      />
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      <form
        className="emp-toolbar"
        role="search"
        onSubmit={(event) => {
          event.preventDefault()
          search.submit()
        }}
      >
        <label>
          {text('keyword')} <input value={search.draft} onChange={(event) => search.setDraft(event.target.value)} />
        </label>
        <button type="submit">{text('search')}</button>
      </form>
      {list.isPending && <p role="status">{text('loading')}</p>}
      {list.isError && <p role="alert">{text('loadFailed')}</p>}
      {list.data?.items.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {list.data.items.map((post) => (
                <tr key={post.id}>
                  <td>
                    {post.pinned && <StatusBadge tone="info">{text('pinned')}</StatusBadge>}{' '}
                    <Link to={BOARD_ROUTES.detail.replace(':id', encodeURIComponent(post.id))}>{post.title}</Link>
                  </td>
                  <td>{post.authorName}</td>
                  <td>{formatDay(post.createdAt)}</td>
                  <td className="emp-num">{post.commentCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
