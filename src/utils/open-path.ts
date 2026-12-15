import { matchPath } from 'react-router'
import { OPEN_PATHS } from '../configs/open-paths'

/** 권한 확인 없이 열어 둔 경로인지 */
export function isOpenPath(pathname: string): boolean {
  return OPEN_PATHS.some((path) => matchPath({ path, end: true }, pathname) !== null)
}
