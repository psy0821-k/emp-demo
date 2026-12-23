import { translateRegistered } from '../../i18n/translate-label'
import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { FormField } from '../FormField'
import { toFormErrors } from '../FormField/form-errors'
import { useAdminAccountText } from '../../locales/admin-account-text'
import type { Account } from '../../types/admin-account-types'
import { toAccountFormValues, validateAccount } from './account-validation'
import type { AccountField, AccountFormValues } from './account-validation'
import { useAdminAccountApi, useEmployeeOptions, useRoles } from '../../hooks/useAdminAccounts'

interface AccountFormProps {
  /** 고칠 계정. 없으면 새 계정을 등록한다 */
  account: Account | null
  onSaved: (saved: Account) => void
  onCancel: () => void
}

const FIELDS: readonly AccountField[] = ['loginId', 'name', 'email', 'roleId']

/**
 * 계정 등록과 수정 폼. 아이디는 등록할 때만 입력하고 비밀번호는 다루지 않는다(서버가 임시 비밀번호를 전달한다).
 * 역할 목록을 불러오지 못하면 저장할 수 없다.
 */
export function AccountForm({ account, onSaved, onCancel }: AccountFormProps) {
  const text = useAdminAccountText()
  const api = useAdminAccountApi()
  const roles = useRoles()
  const roleId = useId()
  const employees = useEmployeeOptions()
  const employeeId = useId()
  const isNew = account === null
  const [values, setValues] = useState<AccountFormValues>(() => toAccountFormValues(account))
  const [errors, setErrors] = useState<Partial<Record<AccountField, string>>>({})
  const [formError, setFormError] = useState<string | undefined>()
  const [isSaving, setIsSaving] = useState(false)
  const pending = useRef(false)

  const change = (field: keyof AccountFormValues) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (pending.current || roles.data === undefined) return
    const form = event.currentTarget
    const { values: input, errors: invalid } = validateAccount(values, isNew)
    const firstInvalid = FIELDS.find((field) => invalid[field] !== undefined)
    setFormError(undefined)
    if (firstInvalid !== undefined) {
      setErrors(Object.fromEntries(FIELDS.flatMap((field) => (invalid[field] === undefined ? [] : [[field, text(invalid[field])]]))))
      const target = form.elements.namedItem(firstInvalid)
      if (target instanceof HTMLElement) target.focus()
      return
    }
    setErrors({})
    pending.current = true
    setIsSaving(true)
    try {
      onSaved(isNew ? await api.create(input) : await api.update(account.id, input))
    } catch (error) {
      const result = toFormErrors(error, FIELDS, text('requestFailed'))
      setErrors(result.fields)
      setFormError(result.form)
    } finally {
      pending.current = false
      setIsSaving(false)
    }
  }

  const roleError = errors.roleId
  return (
    <form
      className="emp-form emp-panel"
      onSubmit={(event) => void submit(event)}
      noValidate
      aria-busy={isSaving}
      aria-label={text(isNew ? 'newTitle' : 'editTitle')}
    >
      <h3>{text(isNew ? 'newTitle' : 'editTitle')}</h3>
      {formError !== undefined && <p role="alert">{formError}</p>}
      <FormField
        label={text('loginId')}
        name="loginId"
        value={values.loginId}
        onChange={change('loginId')}
        disabled={!isNew}
        autoComplete="off"
        error={errors.loginId}
      />
      <FormField label={text('name')} name="name" value={values.name} onChange={change('name')} autoComplete="off" error={errors.name} />
      <FormField
        label={text('email')}
        name="email"
        type="email"
        value={values.email}
        onChange={change('email')}
        autoComplete="off"
        error={errors.email}
      />
      <div className="emp-field">
        <label htmlFor={roleId}>{text('role')}</label>
        <select
          id={roleId}
          name="roleId"
          value={values.roleId}
          disabled={roles.data === undefined}
          aria-invalid={roleError === undefined ? undefined : true}
          aria-describedby={roleError === undefined ? undefined : `${roleId}-error`}
          onChange={(event) => change('roleId')(event.target.value)}
        >
          <option value="">{text('roleSelect')}</option>
          {roles.data?.map((role) => (
            <option key={role.id} value={role.id}>
              {translateRegistered(role.name)}
            </option>
          ))}
        </select>
        {roles.isPending && <span role="status"> {text('loading')}</span>}
        {roles.isError && (
          <p role="alert">
            {text('rolesLoadFailed')}{' '}
            <button type="button" onClick={() => void roles.refetch()}>
              {text('retry')}
            </button>
          </p>
        )}
        {roleError !== undefined && (
          <p id={`${roleId}-error`} className="emp-field-error">
            {roleError}
          </p>
        )}
      </div>
      <div className="emp-field">
        <label htmlFor={employeeId}>{text('employee')}</label>
        <select
          id={employeeId}
          name="employeeId"
          value={values.employeeId}
          disabled={employees.data === undefined}
          onChange={(event) => change('employeeId')(event.target.value)}
        >
          <option value="">{text('employeeNone')}</option>
          {employees.data?.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.name} ({employee.departmentName})
            </option>
          ))}
        </select>
        <p className="emp-summary">{text('employeeHint')}</p>
      </div>
      <div className="emp-actions">
        <button type="submit" className="emp-button--primary" disabled={isSaving || roles.data === undefined}>
          {isSaving ? text('saving') : text('save')}
        </button>
        <button type="button" onClick={onCancel} disabled={isSaving}>
          {text('cancel')}
        </button>
      </div>
    </form>
  )
}
