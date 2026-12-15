import { Link, Outlet, useLocation } from 'react-router'
import { AdminHeader, SidebarMenu } from '../components/Admin'
import { AdminLayout } from '../layouts/AdminLayout'
import type { AppMenuItem } from '../features/feature-types'
import { toMenuItems } from './app-menu-items'
import { APP_FEATURES } from '../features'
import { HeaderActions } from './header-actions'
import { findSectionId, toSectionMenu } from './menu-sections'

const HOME_MENU: AppMenuItem = { path: '/', label: '홈' }

const allowAll = () => true
const useAllowAll = () => allowAll

/** 메뉴 항목을 보일지 판단하는 hook. 연결한 기능이 없으면 모두 보인다 */
const useMenuFilter = APP_FEATURES.find((feature) => feature.useMenuFilter !== undefined)?.useMenuFilter ?? useAllowAll

const MENU = [HOME_MENU, ...APP_FEATURES.flatMap((feature) => feature.menu ?? [])]

/** 관리자 화면 틀(admin-shell)의 헤더, 사이드바, 본문을 연결한 앱 틀 */
export function AppShell() {
  const { pathname } = useLocation()
  const canShow = useMenuFilter()
  const items = toSectionMenu(toMenuItems(MENU.filter(({ path }) => canShow(path))))
  return (
    <AdminLayout
      header={
        <AdminHeader
          title={
            <Link to="/" className="emp-brand">
              <strong>demo</strong>
              <span>병원 운영</span>
            </Link>
          }
          actions={<HeaderActions />}
        />
      }
      sidebar={
        <SidebarMenu
          items={items}
          currentPath={pathname}
          renderLink={(item, children, isActive) => (
            // 현재 위치는 가장 길게 맞는 항목 하나만 표시한다(NavLink는 상위 경로도 함께 표시한다)
            <Link to={item.href ?? '/'} aria-current={isActive ? 'page' : undefined}>
              {children}
            </Link>
          )}
        />
      }
    >
      {/* 기능 화면의 기본 모양(버튼, 입력, 표)은 .emp-main 안에서 적용된다 */}
      <div className="emp-main" data-section={findSectionId(pathname)}>
        <Outlet />
      </div>
    </AdminLayout>
  )
}
