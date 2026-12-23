import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { useState } from 'react'
import { ApiError } from '../../api/api-error'
import { useNavigate, useSearchParams } from 'react-router'
import { APPROVAL_ROUTES } from '../../configs/approval-config'
import { ExpenseFields, LeaveFields, FORM_KEYS } from '../../components/Approval'
import { EMPTY_APPROVAL, findApprovalError, toApprovalValues } from '../../utils/approval-logic'
import { useApprovalText } from '../../locales/approval-text'
import { APPROVAL_FORMS } from '../../types/approval-types'
import type { ApprovalValues } from '../../types/approval-types'
import { useApprovalApi } from '../../hooks/useApproval'
import { isSafeId } from '../../api/safe-id'
import { APPROVAL_KEY } from '../../configs/query-keys'

const APPROVER_KEYS = ['approver1', 'approver2', 'approver3'] as const

/** 휴가 신청의 409는 날짜 겹침(시작일 오류가 있음) 또는 잔여 일수 부족이다 */
function findSubmitError(failure: unknown, { form }: ApprovalValues) {
  if (form !== 'leave' || !(failure instanceof ApiError) || failure.status !== 409) return 'actionFailed'
  return failure.parsed.fieldErrors?.['startDate'] === undefined ? 'errLeaveBalance' : 'errLeaveOverlap'
}

/** 결재 작성. 주소에 from이 있으면 그 문서를 복사해 채운다 */
export function ApprovalWritePage() {
  const text = useApprovalText()
  const api = useApprovalApi()
  const [params] = useSearchParams()
  const from = params.get('from') ?? ''
  const source = useQuery({
    queryKey: [...APPROVAL_KEY, 'detail', from],
    queryFn: ({ signal }) => api.detail(from, signal),
    enabled: isSafeId(from),
  })

  if (isSafeId(from) && source.isPending) return <p role="status">{text('loading')}</p>
  return <ApprovalWriteForm key={from} initial={source.data === undefined ? EMPTY_APPROVAL : toApprovalValues(source.data)} />
}

function ApprovalWriteForm({ initial }: { initial: ApprovalValues }) {
  const text = useApprovalText()
  const api = useApprovalApi()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [values, setValues] = useState(initial)
  const [error, setError] = useState('')
  const approvers = useQuery({ queryKey: [...APPROVAL_KEY, 'approvers'], queryFn: ({ signal }) => api.approvers(signal) })
  const create = useMutation({
    mutationFn: (submitted: ApprovalValues) => api.create(submitted),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: APPROVAL_KEY })
      void navigate(`${APPROVAL_ROUTES.inbox}?box=mine`)
    },
    onError: (failure, submitted) => setError(text(findSubmitError(failure, submitted))),
  })
  const change = (next: Partial<ApprovalValues>) => setValues((current) => ({ ...current, ...next }))
  const chooseApprover = (index: number, id: string) => {
    const approverIds: ApprovalValues['approverIds'] = [...values.approverIds]
    approverIds[index] = id
    change({ approverIds })
  }

  return (
    <section aria-labelledby="approval-write-title">
      <PageHeader titleId="approval-write-title" title={text('writeTitle')} />
      {approvers.isError && <p role="alert">{text('loadFailed')}</p>}
      <form
        className="emp-op-form emp-panel"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (create.isPending) return
          const found = findApprovalError(values)
          setError(found === undefined ? '' : text(found))
          if (found === undefined) create.mutate(values)
        }}
      >
        <p>
          <label>
            {text('formType')}{' '}
            <select
              value={values.form}
              onChange={(event) => change({ form: APPROVAL_FORMS.find((form) => form === event.target.value) ?? 'general' })}
            >
              {APPROVAL_FORMS.map((form) => (
                <option key={form} value={form}>
                  {text(FORM_KEYS[form])}
                </option>
              ))}
            </select>
          </label>
        </p>
        <p>
          <label>
            {text('title')} <input maxLength={100} value={values.title} onChange={(event) => change({ title: event.target.value })} />
          </label>
        </p>
        {values.form === 'leave' && <LeaveFields values={values} onChange={change} />}
        {values.form === 'expense' && <ExpenseFields values={values} onChange={change} />}
        <p>
          <label>
            {text('content')}{' '}
            <textarea rows={5} maxLength={2000} value={values.content} onChange={(event) => change({ content: event.target.value })} />
          </label>
        </p>
        <p>
          {APPROVER_KEYS.map((key, index) => (
            <label key={key}>
              {text(key)}{' '}
              <select value={values.approverIds[index]} onChange={(event) => chooseApprover(index, event.target.value)}>
                <option value="">{text('chooseApprover')}</option>
                {(approvers.data ?? []).map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </p>
        <p role="alert">{error}</p>
        <button type="submit" disabled={create.isPending}>
          {text(create.isPending ? 'busy' : 'submit')}
        </button>
      </form>
    </section>
  )
}
