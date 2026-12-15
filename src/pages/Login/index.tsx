import { Suspense, lazy } from 'react'
import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { getReturnPath } from '../../auth/return-path'
import { LoginForm } from '../../auth/login-form'
import { useAuth } from '../../hooks/useAuth'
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
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'authenticated') return <Navigate to={getReturnPath(location.state, '/')} replace />
  return (
    <div className={S.screen}>
      <section className={S.intro} aria-label="서비스 소개">
        <p className={S.brand}>demo</p>
        <p className={S.headline}>병원의 하루를 이어 주는 직원·물품 관리</p>
        {/* 3교대 근무 띠: 근무표와 같은 색을 쓴다 */}
        <ul className={S.shiftBand}>
          <li data-shift="day">주간</li>
          <li data-shift="evening">오후</li>
          <li data-shift="night">야간</li>
        </ul>
      </section>
      <main className={`emp-login ${S.login}`}>
        <h1>로그인</h1>
        <LoginForm />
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
