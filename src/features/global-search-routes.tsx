import { useCanSee } from '../hooks/useCanSee'
import { lazyPage } from './lazy-page'

const SearchPage = lazyPage(() => import('../pages/GlobalSearch'), 'SearchPage')

// 볼 권한이 없는 화면의 결과는 숨긴다
export function GlobalSearchRoute() {
  return <SearchPage canSee={useCanSee()} />
}
