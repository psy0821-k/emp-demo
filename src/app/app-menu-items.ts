import type { AppMenuItem } from '../features/feature-types'
import { translateLabel } from '../i18n/translate-label'

/** 관리자 화면 틀의 메뉴 항목 모양(`{ id, label, href }`)이며 하위 메뉴가 없다 */
export interface ShellMenuItem {
  id: string
  label: string
  href: string
}

/** 기능이 등록한 메뉴를 관리자 화면 틀의 메뉴 모양으로 바꾼다. 경로가 곧 식별자이자 링크다 */
export function toMenuItems(menu: readonly AppMenuItem[]): ShellMenuItem[] {
  return menu.map(({ path, label }) => ({ id: path, label: translateLabel(label), href: path }))
}
