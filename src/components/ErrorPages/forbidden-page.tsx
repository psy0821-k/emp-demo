import { ErrorScreen, NavigationButtons } from './error-screen'
import { useErrorText } from '../../locales/error-text'

interface ForbiddenErrorPageProps {
  onGoHome?: (() => void) | undefined
  onGoBack?: (() => void) | undefined
  /** 기본 문구를 바꿀 때 */
  title?: string | undefined
  description?: string | undefined
}

/**
 * 권한이 없을 때(403)의 화면. 서버가 403을 준 경우처럼 권한 모듈 밖에서 쓴다.
 * 이름은 권한 모듈의 ForbiddenPage와 겹치지 않게 ForbiddenErrorPage로 했다.
 */
export function ForbiddenErrorPage({ onGoHome, onGoBack, title, description }: ForbiddenErrorPageProps) {
  const text = useErrorText()
  return (
    <ErrorScreen code="403" title={title ?? text('forbiddenTitle')} description={description ?? text('forbiddenDescription')}>
      <NavigationButtons onGoHome={onGoHome} onGoBack={onGoBack} />
    </ErrorScreen>
  )
}
