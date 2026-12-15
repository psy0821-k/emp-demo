import { HomePage } from '../pages/Home'
import { useCanSee } from './use-can-see'

/** 홈 화면에 볼 수 있는 화면 판단 함수를 이어 준다 */
export function HomeRoute() {
  return <HomePage canSee={useCanSee()} />
}
