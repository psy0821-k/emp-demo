import { formatDay } from '../../utils/format-region'
import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { BOARD_ROUTES } from '../../configs/board-config'
import { useBoardText } from '../../locales/board-text'
import { PostForm } from '../../components/Board'
import { useBoardAction, useBoardApi } from '../../hooks/useBoard'
import { BOARD_KEY } from '../../configs/query-keys'

/** 글 본문과 댓글. 수정·삭제·고정 버튼은 서버가 허용한 사람에게만 보인다 */
export function PostDetailPage() {
  const text = useBoardText()
  const api = useBoardApi()
  const navigate = useNavigate()
  const { id = '' } = useParams()
  const detail = useQuery({ queryKey: [...BOARD_KEY, 'detail', id], queryFn: ({ signal }) => api.detail(id, signal) })
  const action = useBoardAction()
  const [editing, setEditing] = useState(false)
  const [comment, setComment] = useState('')
  const post = detail.data

  return (
    <section aria-labelledby="post-title">
      <PageHeader titleId="post-title" title={post?.title ?? text('pageTitle')}>
        <Link to={BOARD_ROUTES.list} className="emp-button">
          {text('back')}
        </Link>
      </PageHeader>
      {detail.isPending && <p role="status">{text('loading')}</p>}
      {detail.isError && <p role="alert">{text('loadFailed')}</p>}
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {post !== undefined && (
        <>
          <article className="emp-panel">
            <p>
              <small>
                {post.authorName} · {formatDay(post.createdAt)}
              </small>
            </p>
            <p className="emp-prose">{post.body}</p>
          </article>
          <div className="emp-actions">
            {post.canEdit && (
              <button type="button" onClick={() => setEditing((value) => !value)}>
                {text(editing ? 'cancel' : 'edit')}
              </button>
            )}
            {post.canPin && (
              <button type="button" disabled={action.isPending} onClick={() => action.run(() => api.pin(id, !post.pinned))}>
                {text(post.pinned ? 'unpin' : 'pin')}
              </button>
            )}
            {post.canDelete && (
              <button
                type="button"
                className="emp-button--danger"
                disabled={action.isPending}
                onClick={() =>
                  action.run(
                    () => api.remove(id),
                    () => void navigate(BOARD_ROUTES.list),
                  )
                }
              >
                {text('remove')}
              </button>
            )}
          </div>
          {editing && (
            <PostForm
              heading={text('edit')}
              initial={{ title: post.title, body: post.body }}
              disabled={action.isPending}
              onSubmit={(values) =>
                action.run(
                  () => api.edit(id, values),
                  () => setEditing(false),
                )
              }
            />
          )}
          <h3>{text('comments')}</h3>
          {post.comments.length === 0 && <p className="emp-empty">{text('noComments')}</p>}
          <ul className="emp-row-list">
            {post.comments.map((row) => (
              <li key={row.id}>
                <span>
                  <strong>{row.authorName}</strong> {row.body} <small>{formatDay(row.createdAt)}</small>
                </span>
                {row.canDelete && (
                  <button
                    type="button"
                    className="emp-button--danger"
                    disabled={action.isPending}
                    onClick={() => action.run(() => api.removeComment(id, row.id))}
                  >
                    {text('remove')}
                  </button>
                )}
              </li>
            ))}
          </ul>
          <form
            className="emp-toolbar"
            onSubmit={(event) => {
              event.preventDefault()
              action.run(
                () => api.comment(id, comment),
                () => setComment(''),
              )
            }}
          >
            <input aria-label={text('comments')} maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)} />
            <button type="submit" disabled={action.isPending || comment.trim() === ''}>
              {text('addComment')}
            </button>
          </form>
        </>
      )}
    </section>
  )
}
