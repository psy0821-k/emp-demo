import { NavLink, Outlet, useLocation } from 'react-router'
import { AdminHeader } from '../admin/admin-header'
import { AdminLayout } from '../admin/admin-layout'
import { SidebarMenu } from '../admin/sidebar-menu'
import type { AppMenuItem } from './app-feature'
import { toMenuItems } from './app-menu-items'
import { APP_FEATURES } from './features'
import { HeaderActions } from './header-actions'
import { useMenuFilter } from './use-menu-filter'

const HOME_MENU: AppMenuItem = { path: '/', label: '홈' }

const MENU = [HOME_MENU, ...APP_FEATURES.flatMap((feature) => feature.menu ?? [])]

/** 관리자 화면 틀(admin-shell)의 헤더, 사이드바, 본문을 연결한 앱 틀 */
export function AppShell() {
  const { pathname } = useLocation()
  const canShow = useMenuFilter()
  const items = toMenuItems(MENU.filter(({ path }) => canShow(path)))
  return (
    <AdminLayout
      header={<AdminHeader title="관리자" actions={<HeaderActions />} />}
      sidebar={
        <SidebarMenu
          items={items}
          currentPath={pathname}
          renderLink={(item, children, isActive) => (
            <NavLink to={item.href ?? '/'} end={item.href === '/'} aria-current={isActive ? 'page' : undefined}>
              {children}
            </NavLink>
          )}
        />
      }
    >
      {/* 기능 화면의 기본 모양(버튼, 입력, 표)은 .emp-main 안에서 적용된다 */}
      <div className="emp-main emp-main--nested">
        <Outlet />
      </div>
    </AdminLayout>
  )
}
