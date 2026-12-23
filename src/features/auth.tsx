import { ProtectedRoute } from '../auth/protected-route'
import { LoginPage } from '../pages/Login'
import type { AppFeature } from './feature-types'
import { AuthFeatureProvider } from '../contexts/AuthContext/provider'
import { UserMenu } from '../components/Auth'
import { PASSWORD_ROUTE } from '../configs/auth-config'
import { lazyPage } from './lazy-page'

const PasswordChangePage = lazyPage(() => import('../pages/PasswordChange'), 'PasswordChangePage')

export const authFeature: AppFeature = {
  name: '로그인',
  Provider: AuthFeatureProvider,
  Guard: ProtectedRoute,
  HeaderActions: UserMenu,
  // 로그인한 모두에게 여는 화면. OPEN_PATHS에도 적는다
  routes: [{ path: PASSWORD_ROUTE, element: <PasswordChangePage /> }],
  publicRoutes: [{ path: '/login', element: <LoginPage /> }],
}
