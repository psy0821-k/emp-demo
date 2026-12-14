import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../page-layout/page-header'
import { useState } from 'react'
import { AUDIT_RESULTS } from './asset-api'
import { useAssetText } from './asset-text'
import { ASSET_KEY, useAssetAction, useAssetApi } from './use-asset'

const COLUMNS = ['number', 'name', 'location', 'result'] as const

/** 자산 실사: 차수를 만들어 자산마다 결과를 표시하고 마감한다 */
export function AssetAuditPage({ canEdit }: { canEdit: boolean }) {
  const text = useAssetText()
  const api = useAssetApi()
  const audits = useQuery({ queryKey: [...ASSET_KEY, 'audits'], queryFn: ({ signal }) => api.audits(signal) })
  const action = useAssetAction()
  const [title, setTitle] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const items = audits.data?.items ?? []
  // 고르지 않으면 가장 최근 실사를 보인다
  const audit = items.find((item) => item.id === selectedId) ?? items[0]
  const hasOpen = items.some((item) => item.closedAt === null)
  const isEditable = canEdit && audit?.closedAt === null

  return (
    <section aria-labelledby="asset-audit-title">
      <PageHeader titleId="asset-audit-title" title={text('auditTitle')} />
      {audits.isPending && <p role="status">{text('loading')}</p>}
      {audits.isError && <p role="alert">{text('loadFailed')}</p>}
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {canEdit && !hasOpen && (
        <form
          className="emp-toolbar"
          onSubmit={(event) => {
            event.preventDefault()
            if (title.trim() !== '') {
              action.run(
                () => api.startAudit(title),
                () => {
                  setTitle('')
                  setSelectedId('')
                },
              )
            }
          }}
        >
          <label>
            {text('auditName')} <input maxLength={60} value={title} onChange={(event) => setTitle(event.target.value)} />
          </label>
          <button type="submit" disabled={action.isPending || title.trim() === ''}>
            {text('startAudit')}
          </button>
        </form>
      )}
      {audits.data !== undefined && audit === undefined && <p className="emp-empty">{text('noAudits')}</p>}
      {audit !== undefined && (
        <>
          <div className="emp-toolbar">
            <label>
              {text('auditName')}{' '}
              <select value={audit.id} onChange={(event) => setSelectedId(event.target.value)}>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title} ({item.startedAt}, {text(item.closedAt === null ? 'inProgress' : 'closed')})
                  </option>
                ))}
              </select>
            </label>
            {isEditable && (
              <button type="button" disabled={action.isPending} onClick={() => action.run(() => api.closeAudit(audit.id))}>
                {text('closeAudit')}
              </button>
            )}
          </div>
          <p>
            {text('unchecked')}: {audit.entries.filter((entry) => entry.result === 'unchecked').length} / {audit.entries.length}
          </p>
          <div className="emp-table-wrap">
          <table>
            <thead>
              <tr>
                {COLUMNS.map((key) => (
                  <th key={key} scope="col">
                    {text(key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {audit.entries.map((entry) => (
                <tr key={entry.assetId}>
                  <td>{entry.number}</td>
                  <td>{entry.name}</td>
                  <td>{entry.place}</td>
                  <td>
                    {isEditable ? (
                      <select
                        aria-label={`${entry.number} ${text('result')}`}
                        value={entry.result}
                        disabled={action.isPending}
                        onChange={(event) => {
                          const result = AUDIT_RESULTS.find((value) => value === event.target.value)
                          if (result !== undefined) action.run(() => api.markAudit(audit.id, entry.assetId, result))
                        }}
                      >
                        {AUDIT_RESULTS.map((result) => (
                          <option key={result} value={result}>
                            {text(result)}
                          </option>
                        ))}
                      </select>
                    ) : (
                      text(entry.result)
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </>
      )}
    </section>
  )
}
