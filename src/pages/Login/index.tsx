import { Suspense, lazy } from 'react'
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { getReturnPath } from '../../auth/return-path'
import { ConnectionError, DemoHint, LoginForm } from '../../components/Auth'
import { useAuth } from '../../hooks/useAuth'
import { useAuthText } from '../../locales/auth-text'
import { useLoginText } from '../../locales/login-text'
import S from './style.module.css'

/** 개발 모드에서만 불러온다. 배포 빌드에는 시험 계정 안내와 목 코드가 들어가지 않는다 */
const MockHint = import.meta.env.DEV
  ? lazy(() => import('../../db/mocks/mock-hint').then((module) => ({ default: module.MockHint })))
  : undefined

interface LoginPageProps {
  /** 로그인 폼 아래에 놓을 것(예: 회원가입 링크) */
  footer?: ReactNode
}

/** 로그인 화면. 이미 로그인했으면 원래 가려던 화면으로 보낸다 */
export function LoginPage({ footer }: LoginPageProps) {
  const { status, restore } = useAuth()
  const location = useLocation()
  const text = useLoginText()
  const authText = useAuthText()
  if (status === 'authenticated') return <Navigate to={getReturnPath(location.state, '/')} replace />
  return (
    <div className={S.screen}>
      <section className={S.intro} aria-label={text('intro')}>
        <p className={S.brand}>demo</p>
        <p className={S.headline}>{text('headline')}</p>
        {/* 3교대 근무 띠: 근무표와 같은 색을 쓴다 */}
        <ul className={S.shiftBand}>
          <li data-shift="day">{text('shiftDay')}</li>
          <li data-shift="evening">{text('shiftEvening')}</li>
          <li data-shift="night">{text('shiftNight')}</li>
        </ul>
      </section>
      <main className={`emp-login ${S.login}`}>
        <h1>{authText('login')}</h1>
        {status === 'unavailable' && <ConnectionError onRetry={() => void restore()} />}
        <LoginForm />
        <DemoHint password={import.meta.env['VITE_DEMO_PASSWORD']} />
        {footer}
        {MockHint !== undefined && (
          <Suspense fallback={null}>
            <MockHint />
          </Suspense>
        )}
      </main>
    </div>
  )
}
