import { matchPath } from 'react-router'
import { APP_FEATURES } from '../../features'

/** 기능이 권한 확인 없이 열어 둔 경로인지. 화면을 그릴 때 읽어 기능 등록 순서와 무관하다 */
export function isOpenPath(pathname: string): boolean {
  return APP_FEATURES.some(({ openPaths }) => openPaths?.some((path) => matchPath({ path, end: true }, pathname) !== null) ?? false)
}
