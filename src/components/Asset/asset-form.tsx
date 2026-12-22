import { translateLabel } from '../../i18n/translate-label'
import { useState } from 'react'
import { ASSET_CATEGORIES, EDITABLE_STATUSES } from '../../services/asset-api'
import type { AssetOptions, AssetValues } from '../../services/asset-api'
import { useAssetText } from '../../locales/asset-text'

interface AssetFormProps {
  title: string
  initial: AssetValues
  options: AssetOptions
  disabled: boolean
  /** 저장이 끝나면 `reset`을 불러 처음 값으로 되돌린다 */
  onSubmit: (values: AssetValues, reset: () => void) => void
}

/** 자산 등록과 수정. 위치를 바꾸면 서버가 이동 기록을 남긴다 */
export function AssetForm({ title, initial, options, disabled, onSubmit }: AssetFormProps) {
  const text = useAssetText()
  const [values, setValues] = useState(initial)
  const [error, setError] = useState('')
  const change = (next: Partial<AssetValues>) => setValues((current) => ({ ...current, ...next }))

  return (
    <form
      className="emp-op-form emp-panel"
      noValidate
      aria-label={title}
      onSubmit={(event) => {
        event.preventDefault()
        const isComplete = values.name.trim() !== '' && values.departmentId !== ''
        setError(isComplete ? '' : text('errRequired'))
        if (isComplete) onSubmit(values, () => setValues(initial))
      }}
    >
      <h3>{title}</h3>
      <p>
        <label>
          {text('name')} <input maxLength={60} value={values.name} onChange={(event) => change({ name: event.target.value })} />
        </label>{' '}
        <label>
          {text('category')}{' '}
          <select
            value={values.category}
            onChange={(event) => change({ category: ASSET_CATEGORIES.find((value) => value === event.target.value) ?? 'other' })}
          >
            {ASSET_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {text(category)}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          {text('status')}{' '}
          <select
            value={values.status}
            onChange={(event) => change({ status: EDITABLE_STATUSES.find((value) => value === event.target.value) ?? 'active' })}
          >
            {EDITABLE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {text(status)}
              </option>
            ))}
          </select>
        </label>
      </p>
      <p>
        <label>
          {text('department')}{' '}
          <select value={values.departmentId} onChange={(event) => change({ departmentId: event.target.value })}>
            <option value="">{text('choose')}</option>
            {options.departments.map((department) => (
              <option key={department.id} value={department.id}>
                {translateLabel(department.name)}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          {text('location')} <input maxLength={60} value={values.location} onChange={(event) => change({ location: event.target.value })} />
        </label>{' '}
        <label>
          {text('manager')}{' '}
          <select value={values.managerId} onChange={(event) => change({ managerId: event.target.value })}>
            <option value="">{text('none')}</option>
            {options.employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>
        </label>
      </p>
      <p>
        <label>
          {text('purchasedAt')}{' '}
          <input type="date" value={values.purchasedAt} onChange={(event) => change({ purchasedAt: event.target.value })} />
        </label>{' '}
        <label>
          {text('memo')} <input maxLength={200} value={values.memo} onChange={(event) => change({ memo: event.target.value })} />
        </label>
      </p>
      <p role="alert">{error}</p>
      <button type="submit" disabled={disabled}>
        {text('save')}
      </button>
    </form>
  )
}
