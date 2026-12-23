import { lazyPage } from './lazy-page'

const BoardPage = lazyPage(() => import('../pages/Board'), 'BoardPage')
const PostDetailPage = lazyPage(() => import('../pages/BoardPostDetail'), 'PostDetailPage')

export function BoardRoute() {
  return <BoardPage />
}

export function PostDetailRoute() {
  return <PostDetailPage />
}
