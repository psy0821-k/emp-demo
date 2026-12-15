import { useMutation } from '@tanstack/react-query'
import { isValidBusinessNumber, normalizeBusinessNumber } from '../../utils/business-number'
import { usePartnerText } from '../../locales/partner-text'
import { usePartnerApi } from '../../hooks/usePartners'

const STATUS_KEYS = {
  active: 'businessStatusActive',
  suspended: 'businessStatusSuspended',
  closed: 'businessStatusClosed',
  unknown: 'businessStatusUnknown',
} as const

/**
 * 사업자등록번호의 영업 상태(계속, 휴업, 폐업) 확인. 서버가 국세청 API를 부른다(인증키는 브라우저에 두지 않는다).
 * 참고용이며 결과로 저장을 막지 않는다. 번호가 바뀌면 `key`로 결과를 지운다.
 */
export function BusinessStatusCheck({ value }: { value: string }) {
  const text = usePartnerText()
  const api = usePartnerApi()
  const check = useMutation({ mutationFn: (number: string) => api.businessStatus(number) })
  const number = normalizeBusinessNumber(value)

  return (
    <p>
      <button type="button" disabled={!isValidBusinessNumber(number) || check.isPending} onClick={() => check.mutate(number)}>
        {text('businessStatusCheck')}
      </button>
      <span role="status">
        {check.data !== undefined && ` ${text(STATUS_KEYS[check.data.status])}`}
        {check.data?.isSample === true && ` (${text('businessStatusSample')})`}
      </span>
      {check.isError && <span role="alert"> {text('businessStatusFailed')}</span>}
    </p>
  )
}
