import { translateLabel } from '../../i18n/translate-label'
import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { FormField } from '../FormField'
import type { Category } from '../../types/category-types'
import { useItemText } from '../../locales/item-text'
import { CATEGORY_NAME_MAX, validateName } from './name-validation'

export interface CategoryFormValues {
  name: string
  parentId: string | null
}

interface CategoryFormProps {
  /** 고칠 분류. 없으면 새 분류다 */
  category: Category | null
  /** 새 분류를 만들 때 처음 선택해 둘 상위 분류 id(최상위면 null) */
  parentId: string | null
  /** 상위 분류로 고를 수 있는 분류(사용 중인 분류만) */
  parentChoices: readonly Category[]
  isSaving: boolean
  /** 서버 오류 등 폼 위에 보일 문구 */
  error?: string | undefined
  onSubmit: (values: CategoryFormValues) => void
  onCancel: () => void
}

/** 분류 등록, 수정 폼. 상위 분류는 새 분류를 만들 때만 고른다(옮기기는 트리에서 한다) */
export function CategoryForm({ category, parentId, parentChoices, isSaving, error, onSubmit, onCancel }: CategoryFormProps) {
  const text = useItemText()
  const parentFieldId = useId()
  const isNew = category === null
  const [name, setName] = useState(category?.name ?? '')
  const [parent, setParent] = useState(parentId ?? '')
  const [nameError, setNameError] = useState<string | undefined>()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSaving) return
    const key = validateName(name, CATEGORY_NAME_MAX)
    if (key !== undefined) {
      setNameError(text(key, { limit: CATEGORY_NAME_MAX }))
      const target = event.currentTarget.elements.namedItem('name')
      if (target instanceof HTMLElement) target.focus()
      return
    }
    onSubmit({ name: name.trim(), parentId: parent === '' ? null : parent })
  }

  return (
    <form className="emp-panel" onSubmit={submit} noValidate aria-label={text(isNew ? 'categoryNewTitle' : 'categoryEditTitle')}>
      <h3>{text(isNew ? 'categoryNewTitle' : 'categoryEditTitle')}</h3>
      {error !== undefined && <p role="alert">{error}</p>}
      <FormField
        label={text('categoryName')}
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
          <label htmlFor={parentFieldId}>{text('categoryParent')}</label>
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
