import { formatDay } from '../../utils/format-region'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { PageHeader } from '../Header'
import { CERTIFICATE_TYPES, createCertificateApi } from '../../services/certificate-api'
import type { CertificateRequest } from '../../services/certificate-api'
import { useCertificateConnection } from '../../contexts/CertificateContext'
import { CertificateSheet } from '../../components/Certificate'
import { useCertificateText } from '../../locales/certificate-text'
import { TableHead } from '../../components/TableHead'

const KEY = ['certificates'] as const
const COLUMNS = ['number', 'type', 'name', 'purpose', 'issuedAt'] as const

/** 증명서 발급: 직원, 종류, 용도를 고르면 바로 발급한다. 발급 기록에서 다시 볼 수 있다 */
export function CertificatePage() {
  const text = useCertificateText()
  const { client, basePath } = useCertificateConnection()
  const api = useMemo(() => createCertificateApi(client, { basePath }), [client, basePath])
  const queryClient = useQueryClient()
  const [request, setRequest] = useState<CertificateRequest>({ employeeId: '', type: 'employment', purpose: '' })
  const [selectedId, setSelectedId] = useState('')
  const [error, setError] = useState('')
  const employees = useQuery({ queryKey: [...KEY, 'employees'], queryFn: ({ signal }) => api.employees(signal) })
  const list = useQuery({ queryKey: [...KEY, 'list'], queryFn: ({ signal }) => api.list(signal) })
  const issue = useMutation({
    mutationFn: (submitted: CertificateRequest) => api.issue(submitted),
    onSuccess: async (issued) => {
      await queryClient.invalidateQueries({ queryKey: KEY })
      setSelectedId(issued.id)
    },
    onError: () => setError(text('issueFailed')),
  })
  const change = (next: Partial<CertificateRequest>) => setRequest((current) => ({ ...current, ...next }))
  // 재직증명서는 재직 중인 직원만 받을 수 있다
  const choices = (employees.data ?? []).filter((employee) => request.type === 'career' || employee.isActive)
  const selected = list.data?.items.find((item) => item.id === selectedId)

  return (
    <section aria-labelledby="certificate-title">
      <PageHeader titleId="certificate-title" title={text('pageTitle')} />
      <form
        className="emp-toolbar"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          if (issue.isPending) return
          const isComplete = choices.some((employee) => employee.id === request.employeeId) && request.purpose.trim() !== ''
          setError(isComplete ? '' : text('errRequired'))
          if (isComplete) issue.mutate(request)
        }}
      >
        <label>
          {text('type')}{' '}
          <select
            value={request.type}
            onChange={(event) => change({ type: CERTIFICATE_TYPES.find((type) => type === event.target.value) ?? 'employment' })}
          >
            {CERTIFICATE_TYPES.map((type) => (
              <option key={type} value={type}>
                {text(type)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {text('name')}{' '}
          <select value={request.employeeId} onChange={(event) => change({ employeeId: event.target.value })}>
            <option value="">{text('chooseEmployee')}</option>
            {choices.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {text('purpose')} <input maxLength={100} value={request.purpose} onChange={(event) => change({ purpose: event.target.value })} />
        </label>
        <button type="submit" disabled={issue.isPending}>
          {text('issue')}
        </button>
        <p role="alert">{error}</p>
      </form>
      {list.isPending && <p role="status">{text('loading')}</p>}
      {(list.isError || employees.isError) && <p role="alert">{text('loadFailed')}</p>}
      {list.data?.items.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {list.data.items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <button type="button" aria-pressed={item.id === selectedId} onClick={() => setSelectedId(item.id)}>
                      {item.number}
                    </button>
                  </td>
                  <td>{text(item.type)}</td>
                  <td>{item.employeeName}</td>
                  <td>{item.purpose}</td>
                  <td>{formatDay(item.issuedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {selected !== undefined && <CertificateSheet certificate={selected} />}
    </section>
  )
}
