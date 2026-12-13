import { ErrorScreen } from './error-screen'
import { useErrorLocale, useErrorText } from './error-text'
import { formatMaintenanceEnd } from './maintenance-format'

interface MaintenancePageProps {
  /** 예상 종료 시각. 없거나 무효하면 보이지 않는다 */
  endsAt?: Date | number | string | undefined
  /** 문의처. 글자로만 보인다 */
  contact?: string | undefined
  /** 있으면 "다시 확인" 버튼을 보인다 */
  onRetry?: (() => void) | undefined
  title?: string | undefined
  description?: string | undefined
}

/** 점검 중 안내 화면. 점검 중인지 판단하는 방법(설정 값, 503 응답)은 부르는 쪽이 정한다 */
export function MaintenancePage({ endsAt, contact, onRetry, title, description }: MaintenancePageProps) {
  const text = useErrorText()
  const locale = useErrorLocale()
  const endText = formatMaintenanceEnd(endsAt, locale)

  return (
    <ErrorScreen title={title ?? text('maintenanceTitle')} description={description ?? text('maintenanceDescription')}>
      {endText !== undefined && (
        <p style={{ margin: 0, width: '100%' }}>
          {text('maintenanceEnds')}: {endText}
        </p>
      )}
      {contact !== undefined && contact !== '' && (
        <p style={{ margin: 0, width: '100%' }}>
          {text('maintenanceContact')}: {contact}
        </p>
      )}
      {onRetry !== undefined && (
        <button type="button" onClick={onRetry}>
          {text('recheck')}
        </button>
      )}
    </ErrorScreen>
  )
}
