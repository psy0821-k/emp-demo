import { ProtectedRoute } from '../../../auth/protected-route'
import { LoginPage } from '../../../pages/Login'
import type { AppFeature } from '../../app-feature'
import { AuthFeatureProvider } from '../../../contexts/AuthContext/provider'
import { UserMenu } from './user-menu'

export const authFeature: AppFeature = {
  name: '로그인',
  Provider: AuthFeatureProvider,
  Guard: ProtectedRoute,
  HeaderActions: UserMenu,
  publicRoutes: [{ path: '/login', element: <LoginPage /> }],
}
