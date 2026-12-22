import { ADMIN_SECTION, SECTIONS } from '../configs/menu-sections'
import type { ShellMenuItem } from './app-menu-items'
import { translateLabel } from '../i18n/translate-label'

export type SectionId = (typeof SECTIONS)[number]['id'] | typeof ADMIN_SECTION.id | 'home'

const isUnder = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`)

/** 경로가 속한 업무 영역. 어느 영역에도 없으면 관리 영역이다 */
export function findSectionId(path: string): SectionId {
  if (path === '/' || path === '/search') return 'home'
  return SECTIONS.find(({ prefixes }) => prefixes.some((prefix) => isUnder(path, prefix)))?.id ?? ADMIN_SECTION.id
}

/** 평평한 메뉴를 영역별로 묶는다. 홈은 맨 위에 그대로 두고, 빈 영역은 뺀다 */
export function toSectionMenu(items: readonly ShellMenuItem[]) {
  const home = items.filter((item) => findSectionId(item.href) === 'home')
  const groups = [...SECTIONS, ADMIN_SECTION].map(({ id, label }) => ({
    id,
    label: translateLabel(label),
    children: items.filter((item) => findSectionId(item.href) === id),
  }))
  return [...home, ...groups.filter((group) => group.children.length > 0)]
}
