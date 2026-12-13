/** 게시판 목 서버의 규칙. 실제 서버가 지켜야 할 규칙과 같다 */

/** 저장 형식이 바뀌면 올려서 옛 저장 데이터를 버린다 */
export const BOARD_STATE_VERSION = 1

export interface BoardUser {
  id: string
  name: string
  isAdmin: boolean
}

export interface Comment {
  id: string
  body: string
  authorId: string
  authorName: string
  createdAt: string
}

export interface Post {
  id: string
  title: string
  body: string
  authorId: string
  authorName: string
  createdAt: string
  pinned: boolean
  comments: Comment[]
}

export interface BoardState {
  version: typeof BOARD_STATE_VERSION
  nextId: number
  posts: Post[]
}

export type BoardFailure = { ok: false; status: 400 | 403 | 404; message: string }
export type BoardResult = { ok: true; state: BoardState } | BoardFailure

const fail = (status: BoardFailure['status'], message: string): BoardFailure => ({ ok: false, status, message })
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const field = (body: unknown, name: string, max: number): string => {
  const value = isRecord(body) ? body[name] : undefined
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

export function createBoardState(): BoardState {
  return { version: BOARD_STATE_VERSION, nextId: 1, posts: [] }
}

export const canModify = (authorId: string, user: BoardUser) => authorId === user.id || user.isAdmin

/** 고정 글이 먼저, 나머지는 나중에 쓴 글부터 */
export function listPosts(state: BoardState, keyword: string): Post[] {
  const needle = keyword.trim().toLowerCase()
  const found = state.posts.filter((post) => needle === '' || `${post.title}\n${post.body}`.toLowerCase().includes(needle))
  return [...found].reverse().sort((a, b) => Number(b.pinned) - Number(a.pinned))
}

const withPost = (state: BoardState, next: Post): BoardState => ({
  ...state,
  posts: state.posts.map((post) => (post.id === next.id ? next : post)),
})
const findPost = (state: BoardState, id: string): Post | BoardFailure =>
  state.posts.find((post) => post.id === id) ?? fail(404, '글을 찾을 수 없습니다.')

function readPost(body: unknown): { title: string; body: string } | BoardFailure {
  const title = field(body, 'title', 100)
  const content = field(body, 'body', 4000)
  return title === '' || content === '' ? fail(400, '제목과 내용을 입력해 주세요.') : { title, body: content }
}

export function addPost(state: BoardState, body: unknown, user: BoardUser, today: string): BoardResult {
  const values = readPost(body)
  if ('ok' in values) return values
  const added: Post = {
    id: `post-${state.nextId}`,
    ...values,
    authorId: user.id,
    authorName: user.name,
    createdAt: today,
    pinned: false,
    comments: [],
  }
  return { ok: true, state: { ...state, nextId: state.nextId + 1, posts: [...state.posts, added] } }
}

export function editPost(state: BoardState, id: string, body: unknown, user: BoardUser): BoardResult {
  const post = findPost(state, id)
  if ('ok' in post) return post
  if (post.authorId !== user.id) return fail(403, '본인의 글만 고칠 수 있습니다.')
  const values = readPost(body)
  return 'ok' in values ? values : { ok: true, state: withPost(state, { ...post, ...values }) }
}

export function deletePost(state: BoardState, id: string, user: BoardUser): BoardResult {
  const post = findPost(state, id)
  if ('ok' in post) return post
  if (!canModify(post.authorId, user)) return fail(403, '본인의 글만 지울 수 있습니다.')
  return { ok: true, state: { ...state, posts: state.posts.filter((row) => row.id !== id) } }
}

export function setPinned(state: BoardState, id: string, pinned: boolean, user: BoardUser): BoardResult {
  const post = findPost(state, id)
  if ('ok' in post) return post
  if (!user.isAdmin) return fail(403, '관리자만 고정할 수 있습니다.')
  return { ok: true, state: withPost(state, { ...post, pinned }) }
}

export function addComment(state: BoardState, id: string, body: unknown, user: BoardUser, today: string): BoardResult {
  const post = findPost(state, id)
  if ('ok' in post) return post
  const content = field(body, 'body', 500)
  if (content === '') return fail(400, '댓글을 입력해 주세요.')
  const added: Comment = { id: `comment-${state.nextId}`, body: content, authorId: user.id, authorName: user.name, createdAt: today }
  return { ok: true, state: { ...withPost(state, { ...post, comments: [...post.comments, added] }), nextId: state.nextId + 1 } }
}

export function deleteComment(state: BoardState, id: string, commentId: string, user: BoardUser): BoardResult {
  const post = findPost(state, id)
  if ('ok' in post) return post
  const comment = post.comments.find((row) => row.id === commentId)
  if (comment === undefined) return fail(404, '댓글을 찾을 수 없습니다.')
  if (!canModify(comment.authorId, user)) return fail(403, '본인의 댓글만 지울 수 있습니다.')
  return { ok: true, state: withPost(state, { ...post, comments: post.comments.filter((row) => row.id !== commentId) }) }
}
