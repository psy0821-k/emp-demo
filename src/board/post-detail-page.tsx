import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { BOARD_ROUTES } from './board-config'
import { useBoardText } from './board-text'
import { PostForm } from './post-form'
import { BOARD_KEY, useBoardAction, useBoardApi } from './use-board'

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
      <p>
        <Link to={BOARD_ROUTES.list}>{text('back')}</Link>
      </p>
      <h2 id="post-title">{post?.title ?? text('pageTitle')}</h2>
      {detail.isPending && <p role="status">{text('loading')}</p>}
      {detail.isError && <p role="alert">{text('loadFailed')}</p>}
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {post !== undefined && (
        <>
          <p>
            {post.authorName} · {post.createdAt}
          </p>
          <p style={{ whiteSpace: 'pre-wrap' }}>{post.body}</p>
          <p>
            {post.canEdit && (
              <button type="button" onClick={() => setEditing((value) => !value)}>
                {text(editing ? 'cancel' : 'edit')}
              </button>
            )}{' '}
            {post.canPin && (
              <button type="button" disabled={action.isPending} onClick={() => action.run(() => api.pin(id, !post.pinned))}>
                {text(post.pinned ? 'unpin' : 'pin')}
              </button>
            )}{' '}
            {post.canDelete && (
              <button type="button" disabled={action.isPending} onClick={() => action.run(() => api.remove(id), () => void navigate(BOARD_ROUTES.list))}>
                {text('remove')}
              </button>
            )}
          </p>
          {editing && (
            <PostForm
              heading={text('edit')}
              initial={{ title: post.title, body: post.body }}
              disabled={action.isPending}
              onSubmit={(values) => action.run(() => api.edit(id, values), () => setEditing(false))}
            />
          )}
          <h3>{text('comments')}</h3>
          {post.comments.length === 0 && <p>{text('noComments')}</p>}
          <ul>
            {post.comments.map((row) => (
              <li key={row.id}>
                <strong>{row.authorName}</strong> {row.body} <small>{row.createdAt}</small>{' '}
                {row.canDelete && (
                  <button type="button" disabled={action.isPending} onClick={() => action.run(() => api.removeComment(id, row.id))}>
                    {text('remove')}
                  </button>
                )}
              </li>
            ))}
          </ul>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              action.run(
                () => api.comment(id, comment),
                () => setComment(''),
              )
            }}
          >
            <input aria-label={text('comments')} maxLength={500} value={comment} onChange={(event) => setComment(event.target.value)} />{' '}
            <button type="submit" disabled={action.isPending || comment.trim() === ''}>
              {text('addComment')}
            </button>
          </form>
        </>
      )}
    </section>
  )
}
