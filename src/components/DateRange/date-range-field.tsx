import { useId } from 'react'
import { validateDateRange } from '../../utils/date-range'
import type { DateRangeError, DateRangeValue } from '../../utils/date-range'
import { useDateRangeText } from '../../locales/date-range-text'
import type { DateRangeTextKey } from '../../locales/date-range-text-keys'

interface DateRangeFieldProps {
  value: DateRangeValue
  /** 입력할 때마다 부른다. 오류가 있는 값도 올라오므로 제출 전에 validateDateRange로 확인한다 */
  onChange: (value: DateRangeValue) => void
  /** 묶음의 이름(legend). 화면 낭독기가 읽는다 */
  label: string
  /** 선택할 수 있는 최대 일수(시작일과 종료일 포함). 서버도 같은 기준으로 다시 검증한다 */
  maxDays?: number | undefined
}

const ERROR_KEYS: Record<DateRangeError, DateRangeTextKey> = {
  incomplete: 'incomplete',
  invalid: 'invalid',
  reversed: 'reversed',
  'too-long': 'tooLong',
}

/** 시작일과 종료일을 입력하는 부품. 값은 YYYY-MM-DD 문자열이다. 오류가 있으면 입력 아래에 문구를 보인다 */
export function DateRangeField({ value, onChange, label, maxDays }: DateRangeFieldProps) {
  const text = useDateRangeText()
  const messageId = useId()
  const error = validateDateRange(value, { maxDays })
  const describedBy = error === undefined ? undefined : messageId

  return (
    <fieldset>
      <legend>{label}</legend>
      <input
        type="date"
        aria-label={`${label} ${text('rangeStart')}`}
        aria-invalid={error !== undefined}
        aria-describedby={describedBy}
        value={value.from}
        onChange={(event) => onChange({ from: event.target.value, to: value.to })}
      />
      {' ~ '}
      <input
        type="date"
        aria-label={`${label} ${text('rangeEnd')}`}
        aria-invalid={error !== undefined}
        aria-describedby={describedBy}
        value={value.to}
        onChange={(event) => onChange({ from: value.from, to: event.target.value })}
      />
      {error !== undefined && (
        <p id={messageId} role="alert" style={{ margin: '4px 0 0' }}>
          {text(ERROR_KEYS[error])}
          {error === 'too-long' && maxDays !== undefined && ` (${maxDays})`}
        </p>
      )}
    </fieldset>
  )
}
