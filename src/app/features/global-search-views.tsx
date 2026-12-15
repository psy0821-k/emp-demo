import { SearchPage } from '../../pages/GlobalSearch'
import { useCanSee } from '../use-can-see'

// 볼 권한이 없는 화면의 결과는 숨긴다
export function GlobalSearchRoute() {
  return <SearchPage canSee={useCanSee()} />
}
