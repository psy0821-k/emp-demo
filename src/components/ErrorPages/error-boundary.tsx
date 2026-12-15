import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'
import { ErrorScreen, NavigationButtons } from './error-screen'
import { useErrorText } from '../../locales/error-text'
import { haveResetKeysChanged } from '../../utils/reset-keys'

interface ErrorBoundaryProps {
  children: ReactNode
  /** 오류가 났을 때 기본 안내 대신 보일 화면 */
  fallback?: ReactNode
  /** 잡은 오류와 컴포넌트 스택을 받는다. 로그 서비스로 보내는 곳이다. 화면에는 보이지 않는다 */
  onError?: ((error: Error, componentStack: string | undefined) => void) | undefined
  /** 다시 시도로 오류 상태를 지울 때 부른다 */
  onReset?: (() => void) | undefined
  /** 이 값이 바뀌면 오류 상태를 자동으로 지운다(예: 주소가 바뀔 때 [pathname]) */
  resetKeys?: readonly unknown[] | undefined
  /** 있으면 기본 안내에 홈으로 이동 버튼을 보인다 */
  onGoHome?: (() => void) | undefined
}

interface ErrorBoundaryState {
  hasError: boolean
}

function DefaultFallback({ onRetry, onGoHome }: { onRetry: () => void; onGoHome?: (() => void) | undefined }) {
  const text = useErrorText()
  return (
    <ErrorScreen title={text('errorTitle')} description={text('errorDescription')} role="alert">
      <button type="button" onClick={onRetry}>
        {text('retry')}
      </button>
      <NavigationButtons onGoHome={onGoHome} />
    </ErrorScreen>
  )
}

/**
 * 화면을 그리다 난 오류를 잡아 안내를 보인다. 오류 내용과 스택은 화면에 보이지 않고 onError로만 넘긴다.
 * 이벤트 핸들러와 비동기 코드(setTimeout, 요청 콜백)의 오류는 잡지 못한다.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  override componentDidCatch(error: unknown, info: ErrorInfo): void {
    try {
      this.props.onError?.(error instanceof Error ? error : new Error(String(error)), info.componentStack ?? undefined)
    } catch {
      // 로그 전송이 실패해도 안내 화면은 유지한다
    }
  }

  override componentDidUpdate(previous: ErrorBoundaryProps): void {
    if (this.state.hasError && haveResetKeysChanged(previous.resetKeys, this.props.resetKeys)) this.reset()
  }

  reset = (): void => {
    this.props.onReset?.()
    this.setState({ hasError: false })
  }

  override render(): ReactNode {
    if (!this.state.hasError) return this.props.children
    return this.props.fallback ?? <DefaultFallback onRetry={this.reset} onGoHome={this.props.onGoHome} />
  }
}
