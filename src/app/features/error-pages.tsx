import { Outlet, useLocation, useNavigate } from 'react-router'
import type { AppFeature } from '../app-feature'
import { ErrorBoundary } from '../../error-pages/error-boundary'
import { NotFoundPage } from '../../error-pages/not-found-page'

function NotFoundRoute() {
  const navigate = useNavigate()
  return <NotFoundPage onGoHome={() => void navigate('/')} onGoBack={() => void navigate(-1)} />
}

/** 한 화면에서 오류가 나도 메뉴는 남고, 다른 화면으로 가면 풀린다 */
function ErrorLayout() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  return (
    <ErrorBoundary resetKeys={[pathname]} onGoHome={() => void navigate('/')}>
      <Outlet />
    </ErrorBoundary>
  )
}

export const errorPagesFeature: AppFeature = {
  name: 'error-pages',
  NotFound: NotFoundRoute,
  ErrorLayout,
}
