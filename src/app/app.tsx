import { BrowserRouter, Route, Routes } from 'react-router'
import { AppShell } from './app-shell'
import { APP_FEATURES } from '../features'
import { HomePage } from '../pages/Home'

const routes = APP_FEATURES.flatMap((feature) => feature.routes ?? [])
const publicRoutes = APP_FEATURES.flatMap((feature) => feature.publicRoutes ?? [])
const Guard = APP_FEATURES.find((feature) => feature.Guard !== undefined)?.Guard
const RouteGuard = APP_FEATURES.find((feature) => feature.RouteGuard !== undefined)?.RouteGuard
const NotFound = APP_FEATURES.find((feature) => feature.NotFound !== undefined)?.NotFound
const ErrorLayout = APP_FEATURES.find((feature) => feature.ErrorLayout !== undefined)?.ErrorLayout

export function App() {
  const pages = (
    <BrowserRouter>
      <Routes>
        {publicRoutes.map(({ path, element }) => (
          <Route key={path} path={path} element={element} />
        ))}
        <Route element={Guard ? <Guard /> : undefined}>
          <Route element={<AppShell />}>
            <Route element={ErrorLayout ? <ErrorLayout /> : undefined}>
              <Route index element={<HomePage />} />
              <Route element={RouteGuard ? <RouteGuard /> : undefined}>
                {routes.map(({ path, element }) => (
                  <Route key={path} path={path} element={element} />
                ))}
              </Route>
              <Route path="*" element={NotFound ? <NotFound /> : <p role="alert">없는 화면입니다.</p>} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
  return APP_FEATURES.reduceRight(
    (children, { name, Provider }) => (Provider ? <Provider key={name}>{children}</Provider> : children),
    pages,
  )
}
