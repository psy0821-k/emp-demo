import type { ReactNode } from 'react'
import { useErrorText } from '../../locales/error-text'

interface ErrorScreenProps {
  /** 제목 위에 보일 코드(예: '404') */
  code?: string | undefined
  title: string
  description?: string | undefined
  /** 'alert'면 화면 낭독기가 바로 읽는다. 오류가 방금 난 경우에 쓴다 */
  role?: 'alert' | undefined
  /** 아래에 놓을 동작 버튼 */
  children?: ReactNode
}

/** 오류 화면의 공통 바탕. 제목은 h1이다. 글자만 쓰며 HTML로 해석하지 않는다 */
export function ErrorScreen({ code, title, description, role, children }: ErrorScreenProps) {
  return (
    <main role={role} className="emp-error-screen">
      {code !== undefined && <p className="emp-error-code">{code}</p>}
      <h1>{title}</h1>
      {description !== undefined && <p>{description}</p>}
      {children !== undefined && <div className="emp-actions">{children}</div>}
    </main>
  )
}

interface NavigationButtonsProps {
  onGoHome?: (() => void) | undefined
  onGoBack?: (() => void) | undefined
}

/** 이동 버튼. 함수를 준 버튼만 보인다 */
export function NavigationButtons({ onGoHome, onGoBack }: NavigationButtonsProps) {
  const text = useErrorText()
  return (
    <>
      {onGoBack !== undefined && (
        <button type="button" onClick={onGoBack}>
          {text('goBack')}
        </button>
      )}
      {onGoHome !== undefined && (
        <button type="button" onClick={onGoHome}>
          {text('goHome')}
        </button>
      )}
    </>
  )
}
