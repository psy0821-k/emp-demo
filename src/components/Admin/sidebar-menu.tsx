import { useState } from 'react'
import type { ReactNode } from 'react'
import { useAdminText } from '../../locales/admin-text'
import type { MenuItem } from '../../types/admin-types'
import { isSafeHref } from './menu-href'
import { containsMenuId, getActiveMenuId, getVisibleMenu } from './menu-state'
import type { MenuVisibility } from './menu-state'

interface SidebarMenuProps {
  items: readonly MenuItem[]
  /** 지금 보고 있는 경로. 가장 길게 맞는 항목 하나가 현재 위치로 보인다 */
  currentPath: string
  /** 항목을 보여도 되는지 판단한다. 권한이 적힌 항목은 이 함수가 없으면 숨는다 */
  isVisible?: MenuVisibility | undefined
  /** 라우터 링크로 그리고 싶을 때. 안전한 주소일 때만 부른다. `isActive`로 현재 위치를 알 수 있다 */
  renderLink?: ((item: MenuItem, children: ReactNode, isActive: boolean) => ReactNode) | undefined
  /** 이름(화면 낭독기용). 안 주면 기본 문구 */
  label?: string | undefined
}

/**
 * 사이드바 메뉴. 안전하지 않은 주소와 주소가 없는 항목은 링크 없는 글자로 그린다.
 * 주소 없이 하위만 있는 항목은 눌러서 펼치는 드롭다운이며, 지금 보는 화면이 든 묶음은 펼쳐 둔다.
 */
export function SidebarMenu({ items, currentPath, isVisible, renderLink, label }: SidebarMenuProps) {
  const text = useAdminText()
  const visible = getVisibleMenu(items, isVisible)
  const activeId = getActiveMenuId(visible, currentPath)
  // 사용자가 직접 열거나 닫은 묶음. 적히지 않은 묶음은 현재 위치를 따른다
  const [toggled, setToggled] = useState<Readonly<Record<string, boolean>>>({})
  const [lastActiveId, setLastActiveId] = useState(activeId)

  // 다른 화면으로 옮기면 그 화면이 든 묶음은 닫아 두었더라도 다시 연다
  if (activeId !== lastActiveId) {
    setLastActiveId(activeId)
    const activeGroup = visible.find((item) => containsMenuId(item, activeId))
    if (activeGroup !== undefined) {
      setToggled((current) => Object.fromEntries(Object.entries(current).filter(([id]) => id !== activeGroup.id)))
    }
  }

  const renderItem = (item: MenuItem): ReactNode => {
    const isActive = item.id === activeId
    const linkable = item.href !== undefined && isSafeHref(item.href)
    const name = (
      <span className={isActive || containsMenuId(item, activeId) ? 'emp-menu-name emp-menu-name--active' : 'emp-menu-name'}>
        {item.label}
      </span>
    )
    const isDropdown = item.children !== undefined && !linkable
    const isOpen = toggled[item.id] ?? containsMenuId(item, activeId)
    let content: ReactNode = name
    if (isDropdown) {
      content = (
        <button
          type="button"
          className="emp-menu-button"
          aria-expanded={isOpen}
          onClick={() => setToggled((current) => ({ ...current, [item.id]: !isOpen }))}
        >
          {name}
        </button>
      )
    } else if (linkable) {
      content = renderLink ? (
        renderLink(item, name, isActive)
      ) : (
        <a href={item.href} aria-current={isActive ? 'page' : undefined}>
          {name}
        </a>
      )
    }
    return (
      // 하위가 있는 항목은 영역 이름이며, id로 영역 색을 고른다
      <li key={item.id} {...(item.children === undefined ? {} : { className: 'emp-menu-group', 'data-section': item.id })}>
        {content}
        {item.children !== undefined && <ul hidden={isDropdown && !isOpen}>{item.children.map(renderItem)}</ul>}
      </li>
    )
  }

  return (
    <nav aria-label={label ?? text('menuLabel')}>
      <ul>{visible.map(renderItem)}</ul>
    </nav>
  )
}
