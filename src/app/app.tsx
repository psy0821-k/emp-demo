import { Fragment } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import { AppShell } from './app-shell'
import { APP_FEATURES } from '../features'
import { HomePage } from '../pages/Home'
import { useGlossaryVersion } from '../i18n/glossary'
import { useLanguage } from '../i18n/language'

const routes = APP_FEATURES.flatMap((feature) => feature.routes ?? [])
const publicRoutes = APP_FEATURES.flatMap((feature) => feature.publicRoutes ?? [])
const Guard = APP_FEATURES.find((feature) => feature.Guard !== undefined)?.Guard
const RouteGuard = APP_FEATURES.find((feature) => feature.RouteGuard !== undefined)?.RouteGuard
const NotFound = APP_FEATURES.find((feature) => feature.NotFound !== undefined)?.NotFound
const ErrorLayout = APP_FEATURES.find((feature) => feature.ErrorLayout !== undefined)?.ErrorLayout

export function App() {
  // 문구는 호출할 때 현재 언어로 고르므로, 언어가 바뀌면 화면을 다시 그린다
  const { language } = useLanguage()
  const glossaryVersion = useGlossaryVersion()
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
  return (
    <Fragment key={`${language}-${glossaryVersion}`}>
      {APP_FEATURES.reduceRight(
        (children, { name, Provider }) => (Provider ? <Provider key={name}>{children}</Provider> : children),
        pages,
      )}
    </Fragment>
  )
}
