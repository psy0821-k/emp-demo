import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../page-layout/page-header'
import { StatusBadge } from '../page-layout/status-badge'
import { useState } from 'react'
import { Link } from 'react-router'
import { BOARD_ROUTES } from './board-config'
import { useBoardText } from './board-text'
import { PostForm } from './post-form'
import { BOARD_KEY, useBoardAction, useBoardApi } from './use-board'

const COLUMNS = ['title', 'author', 'date', 'comments'] as const

/** 글 목록, 검색, 글쓰기. 글은 로그인한 사람이면 누구나 쓴다 */
export function BoardPage() {
  const text = useBoardText()
  const api = useBoardApi()
  const [input, setInput] = useState('')
  const [keyword, setKeyword] = useState('')
  const list = useQuery({ queryKey: [...BOARD_KEY, 'list', keyword], queryFn: ({ signal }) => api.list(keyword, signal) })
  const action = useBoardAction()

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
          setKeyword(input.trim())
        }}
      >
        <label>
          {text('keyword')} <input value={input} onChange={(event) => setInput(event.target.value)} />
        </label>
        <button type="submit">{text('search')}</button>
      </form>
      {list.isPending && <p role="status">{text('loading')}</p>}
      {list.isError && <p role="alert">{text('loadFailed')}</p>}
      {list.data?.items.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <div className="emp-table-wrap">
        <table>
          <thead>
            <tr>
              {COLUMNS.map((key) => (
                <th key={key} scope="col">
                  {text(key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.data.items.map((post) => (
              <tr key={post.id}>
                <td>
                  {post.pinned && <StatusBadge tone="info">{text('pinned')}</StatusBadge>}{' '}
                  <Link to={BOARD_ROUTES.detail.replace(':id', encodeURIComponent(post.id))}>{post.title}</Link>
                </td>
                <td>{post.authorName}</td>
                <td>{post.createdAt}</td>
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
