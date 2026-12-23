import { useState } from 'react'
import { EXPENSE_CATEGORIES, RECEIPT_MAX_BYTES, RECEIPT_TYPES } from '../../configs/approval-config'
import { useApprovalText } from '../../locales/approval-text'
import { translateLabel } from '../../i18n/translate-label'
import type { ApprovalValues } from '../../types/approval-types'
import { LEAVE_TYPES } from '../../types/approval-types'
import { LEAVE_KEYS } from './approval-labels'

interface FieldsProps {
  values: ApprovalValues
  onChange: (change: Partial<ApprovalValues>) => void
}

/** 휴가 양식의 항목 */
export function LeaveFields({ values, onChange }: FieldsProps) {
  const text = useApprovalText()
  return (
    <p>
      <label>
        {text('leaveType')}{' '}
        <select
          value={values.leaveType}
          onChange={(event) => onChange({ leaveType: LEAVE_TYPES.find((type) => type === event.target.value) ?? 'annual' })}
        >
          {LEAVE_TYPES.map((type) => (
            <option key={type} value={type}>
              {text(LEAVE_KEYS[type])}
            </option>
          ))}
        </select>
      </label>{' '}
      <label>
        {text('startDate')} <input type="date" value={values.startDate} onChange={(event) => onChange({ startDate: event.target.value })} />
      </label>{' '}
      <label>
        {text('endDate')} <input type="date" value={values.endDate} onChange={(event) => onChange({ endDate: event.target.value })} />
      </label>{' '}
      <small>{text('endDateHint')}</small>
    </p>
  )
}

/** 지출 양식의 항목 */
export function ExpenseFields({ values, onChange }: FieldsProps) {
  const text = useApprovalText()
  return (
    <p>
      <label>
        {text('usedAt')} <input type="date" value={values.usedAt} onChange={(event) => onChange({ usedAt: event.target.value })} />
      </label>{' '}
      <label>
        {text('amount')}{' '}
        <input inputMode="numeric" maxLength={12} value={values.amount} onChange={(event) => onChange({ amount: event.target.value })} />
      </label>{' '}
      <label>
        {text('category')}{' '}
        <select value={values.category} onChange={(event) => onChange({ category: event.target.value })}>
          <option value="">{text('chooseCategory')}</option>
          {EXPENSE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {translateLabel(category)}
            </option>
          ))}
        </select>
      </label>{' '}
      <ReceiptField values={values} onChange={onChange} />
    </p>
  )
}

/** 영수증 첨부(선택). 파일 내용을 data URL로 담아 보낸다 */
function ReceiptField({ values, onChange }: FieldsProps) {
  const text = useApprovalText()
  const [error, setError] = useState('')
  const choose = (file: File | undefined) => {
    const isAllowed = file !== undefined && RECEIPT_TYPES.includes(file.type) && file.size <= RECEIPT_MAX_BYTES
    setError(file !== undefined && !isAllowed ? text('errReceipt') : '')
    if (!isAllowed) return onChange({ receipt: null })
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') onChange({ receipt: { name: file.name, dataUrl: reader.result } })
    }
    reader.onerror = () => setError(text('errReceipt'))
    reader.readAsDataURL(file)
  }

  return (
    <>
      <label>
        {text('receipt')} <input type="file" accept={RECEIPT_TYPES.join(',')} onChange={(event) => choose(event.target.files?.[0])} />
      </label>
      {values.receipt !== null && <span> {values.receipt.name}</span>}
      {error !== '' && <span role="alert"> {error}</span>}
    </>
  )
}
