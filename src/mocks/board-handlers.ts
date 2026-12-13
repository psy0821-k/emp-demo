import { http, HttpResponse } from 'msw'
import { currentUser } from './auth-logic'
import {
  addComment,
  addPost,
  BOARD_STATE_VERSION,
  canModify,
  createBoardState,
  deleteComment,
  deletePost,
  editPost,
  listPosts,
  setPinned,
} from './board-logic'
import type { BoardResult, BoardState, BoardUser } from './board-logic'
import { MOCK_ADMIN } from './mock-accounts'
import { API_BASE_URL } from './mock-config'
import { errorReply, mockStore, unauthorizedReply } from './mock-handler-utils'

const BASE = `${API_BASE_URL}/board`
const STORAGE_KEY = 'emp-mock-board'

const readJson = (request: Request): Promise<unknown> => request.json().catch(() => undefined)
const today = () => new Date().toLocaleDateString('sv-SE')

async function me(): Promise<BoardUser | undefined> {
  const user = currentUser(await mockStore.load(), Date.now())
  return user && { id: user.id, name: user.name, isAdmin: user.role?.id === MOCK_ADMIN.role.id }
}

function loadBoard(): BoardState {
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<BoardState> | null
    if (raw?.version === BOARD_STATE_VERSION && Array.isArray(raw.posts)) return raw as BoardState
  } catch {
    // 읽지 못하면 빈 상태를 쓴다
  }
  return createBoardState()
}

function reply(result: BoardResult) {
  if (!result.ok) return errorReply(result.status, result.message)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result.state))
  return new HttpResponse(null, { status: 204 })
}

/** 로그인한 사용자에게만 변경을 적용한다 */
async function change(apply: (user: BoardUser) => BoardResult) {
  const user = await me()
  return user === undefined ? unauthorizedReply() : reply(apply(user))
}

export const boardHandlers = [
  http.get(BASE, async ({ request }) => {
    if ((await me()) === undefined) return unauthorizedReply()
    const keyword = new URL(request.url).searchParams.get('keyword') ?? ''
    const items = listPosts(loadBoard(), keyword).map(({ id, title, authorName, createdAt, pinned, comments }) => ({
      id,
      title,
      authorName,
      createdAt,
      pinned,
      commentCount: comments.length,
    }))
    return HttpResponse.json({ items, totalCount: items.length })
  }),
  http.get(`${BASE}/:id`, async ({ params }) => {
    const user = await me()
    if (user === undefined) return unauthorizedReply()
    const post = loadBoard().posts.find((row) => row.id === params['id'])
    if (post === undefined) return errorReply(404, '글을 찾을 수 없습니다.')
    const { authorId, comments, ...rest } = post
    return HttpResponse.json({
      ...rest,
      canEdit: authorId === user.id,
      canDelete: canModify(authorId, user),
      canPin: user.isAdmin,
      comments: comments.map(({ authorId: writer, ...comment }) => ({ ...comment, canDelete: canModify(writer, user) })),
    })
  }),
  http.post(BASE, async ({ request }) => {
    const body = await readJson(request)
    return change((user) => addPost(loadBoard(), body, user, today()))
  }),
  http.put(`${BASE}/:id`, async ({ request, params }) => {
    const body = await readJson(request)
    return change((user) => editPost(loadBoard(), String(params['id']), body, user))
  }),
  http.delete(`${BASE}/:id`, ({ params }) => change((user) => deletePost(loadBoard(), String(params['id']), user))),
  http.post(`${BASE}/:id/pin`, async ({ request, params }) => {
    const body = (await readJson(request)) as { pinned?: unknown } | undefined
    return change((user) => setPinned(loadBoard(), String(params['id']), body?.pinned === true, user))
  }),
  http.post(`${BASE}/:id/comments`, async ({ request, params }) => {
    const body = await readJson(request)
    return change((user) => addComment(loadBoard(), String(params['id']), body, user, today()))
  }),
  http.delete(`${BASE}/:id/comments/:commentId`, ({ params }) =>
    change((user) => deleteComment(loadBoard(), String(params['id']), String(params['commentId']), user)),
  ),
]
