import type { CSSProperties, ReactNode } from 'react'
import { useAdminText } from './admin-text'
import type { MenuItem } from './admin-types'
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

const LIST_STYLE: CSSProperties = { margin: 0, padding: 0, listStyle: 'none' }
const NESTED_STYLE: CSSProperties = { ...LIST_STYLE, paddingLeft: 16 }

/** 사이드바 메뉴. 안전하지 않은 주소와 주소가 없는 항목은 링크 없는 글자로 그리고, 하위 메뉴는 항상 펼쳐 보인다 */
export function SidebarMenu({ items, currentPath, isVisible, renderLink, label }: SidebarMenuProps) {
  const text = useAdminText()
  const visible = getVisibleMenu(items, isVisible)
  const activeId = getActiveMenuId(visible, currentPath)

  const renderItem = (item: MenuItem): ReactNode => {
    const isActive = item.id === activeId
    const linkable = item.href !== undefined && isSafeHref(item.href)
    const name = <span style={{ fontWeight: isActive || containsMenuId(item, activeId) ? 700 : 400 }}>{item.label}</span>
    let content: ReactNode = name
    if (linkable) {
      content = renderLink ? (
        renderLink(item, name, isActive)
      ) : (
        <a href={item.href} aria-current={isActive ? 'page' : undefined}>
          {name}
        </a>
      )
    }
    return (
      <li key={item.id}>
        {content}
        {item.children !== undefined && <ul style={NESTED_STYLE}>{item.children.map(renderItem)}</ul>}
      </li>
    )
  }

  return (
    <nav aria-label={label ?? text('menuLabel')}>
      <ul style={LIST_STYLE}>{visible.map(renderItem)}</ul>
    </nav>
  )
}
