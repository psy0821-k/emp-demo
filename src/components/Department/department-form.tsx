import { translateLabel } from '../../i18n/translate-label'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { FormField } from '../FormField'
import { useDepartmentText } from '../../locales/department-text'
import type { Department } from '../../types/department-types'
import { validateDepartmentName } from './department-validation'

export interface DepartmentFormValues {
  name: string
  parentId: string | null
}

interface DepartmentFormProps {
  /** 고칠 부서. 없으면 새 부서다 */
  department: Department | null
  /** 새 부서를 만들 때 처음 선택해 둘 상위 부서 id(최상위면 null) */
  parentId: string | null
  /** 상위 부서로 고를 수 있는 부서(사용 중인 부서만) */
  parentChoices: readonly Department[]
  isSaving: boolean
  /** 서버 오류 등 폼 위에 보일 문구 */
  error?: string | undefined
  onSubmit: (values: DepartmentFormValues) => void
  onCancel: () => void
}

/** 부서 등록, 수정 폼. 상위 부서는 새 부서를 만들 때만 고른다(옮기기는 트리에서 한다) */
export function DepartmentForm({ department, parentId, parentChoices, isSaving, error, onSubmit, onCancel }: DepartmentFormProps) {
  const text = useDepartmentText()
  const parentFieldId = useId()
  const isNew = department === null
  const [name, setName] = useState(department?.name ?? '')
  const [parent, setParent] = useState(parentId ?? '')
  const [nameError, setNameError] = useState<string | undefined>()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSaving) return
    const key = validateDepartmentName(name)
    if (key !== undefined) {
      setNameError(text(key))
      const target = event.currentTarget.elements.namedItem('name')
      if (target instanceof HTMLElement) target.focus()
      return
    }
    onSubmit({ name: name.trim(), parentId: parent === '' ? null : parent })
  }

  return (
    <form className="emp-panel" onSubmit={submit} noValidate aria-label={text(isNew ? 'newTitle' : 'editTitle')}>
      <h3>{text(isNew ? 'newTitle' : 'editTitle')}</h3>
      {error !== undefined && <p role="alert">{error}</p>}
      <FormField
        label={text('nameField')}
        name="name"
        value={name}
        onChange={(value) => {
          setName(value)
          setNameError(undefined)
        }}
        autoComplete="off"
        error={nameError}
      />
      {isNew && (
        <div className="emp-field">
          <label htmlFor={parentFieldId}>{text('parentField')}</label>
          <select id={parentFieldId} value={parent} onChange={(event) => setParent(event.target.value)}>
            <option value="">{text('topLevel')}</option>
            {parentChoices.map((choice) => (
              <option key={choice.id} value={choice.id}>
                {translateLabel(choice.name)}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="emp-actions">
        <button type="submit" disabled={isSaving}>
          {isSaving ? text('saving') : text('save')}
        </button>
        <button type="button" onClick={onCancel}>
          {text('cancel')}
        </button>
      </div>
    </form>
  )
}
