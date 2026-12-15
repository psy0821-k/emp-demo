import { ErrorScreen, NavigationButtons } from '../../error-pages/error-screen'
import { useErrorText } from '../../error-pages/error-text'

interface NotFoundPageProps {
  onGoHome?: (() => void) | undefined
  onGoBack?: (() => void) | undefined
  /** 기본 문구를 바꿀 때 */
  title?: string | undefined
  description?: string | undefined
}

/** 없는 주소로 들어왔을 때(404)의 화면. 이동은 함수로 받으며 함수를 준 버튼만 보인다 */
export function NotFoundPage({ onGoHome, onGoBack, title, description }: NotFoundPageProps) {
  const text = useErrorText()
  return (
    <ErrorScreen code="404" title={title ?? text('notFoundTitle')} description={description ?? text('notFoundDescription')}>
      <NavigationButtons onGoHome={onGoHome} onGoBack={onGoBack} />
    </ErrorScreen>
  )
}
