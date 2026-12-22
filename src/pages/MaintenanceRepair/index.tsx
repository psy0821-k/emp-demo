import { formatDay } from '../../utils/format-region'
import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../components/Badge'
import { useState } from 'react'
import { useMaintenanceText } from '../../locales/maintenance-text'
import { RepairActions } from '../../components/Maintenance'
import { useMaintenanceAction, useMaintenanceApi, useMaintenanceOptions } from '../../hooks/useMaintenance'
import { TableHead } from '../../components/TableHead'
import { MAINTENANCE_KEY } from '../../configs/query-keys'

const COLUMNS = ['reportedAt', 'asset', 'symptom', 'reporter', 'worker', 'dueDate', 'result', 'status'] as const

const STATUS_TONES = { reported: 'danger', assigned: 'warn', done: 'ok' } as const

/** 고장 접수와 작업 지시. 접수는 누구나, 지시와 완료는 canEdit(서버가 권한을 검증한다) */
export function RepairPage({ canEdit }: { canEdit: boolean }) {
  const text = useMaintenanceText()
  const api = useMaintenanceApi()
  const options = useMaintenanceOptions()
  const list = useQuery({ queryKey: [...MAINTENANCE_KEY, 'requests'], queryFn: ({ signal }) => api.requests(signal) })
  const action = useMaintenanceAction()
  const [assetId, setAssetId] = useState('')
  const [symptom, setSymptom] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const selected = list.data?.items.find((item) => item.id === selectedId && item.status !== 'done')

  return (
    <section aria-labelledby="repair-title">
      <PageHeader titleId="repair-title" title={text('repairTitle')} />
      <form
        className="emp-op-form emp-flow emp-panel"
        onSubmit={(event) => {
          event.preventDefault()
          action.run(
            () => api.report(assetId, symptom),
            () => {
              setAssetId('')
              setSymptom('')
            },
          )
        }}
      >
        <label>
          {text('asset')}{' '}
          <select value={assetId} onChange={(event) => setAssetId(event.target.value)}>
            <option value="">{text('choose')}</option>
            {(options.data?.assets ?? []).map((asset) => (
              <option key={asset.id} value={asset.id}>
                {asset.name}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          {text('symptom')} <input maxLength={200} value={symptom} onChange={(event) => setSymptom(event.target.value)} />
        </label>{' '}
        <button type="submit" disabled={action.isPending || assetId === '' || symptom.trim() === ''}>
          {text('report')}
        </button>
      </form>
      {options.data?.assets.length === 0 && <p>{text('noAssets')}</p>}
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {list.isPending && <p role="status">{text('loading')}</p>}
      {(list.isError || options.isError) && <p role="alert">{text('loadFailed')}</p>}
      {list.data?.items.length === 0 && <p className="emp-empty">{text('noRequests')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {list.data.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.reportedAt}</td>
                  <td>
                    {item.assetNumber} {item.assetName}
                  </td>
                  <td>{item.symptom}</td>
                  <td>{item.reporterName}</td>
                  <td>{item.workerName}</td>
                  <td>{formatDay(item.dueDate)}</td>
                  <td>{item.result}</td>
                  <td>
                    <StatusBadge tone={STATUS_TONES[item.status]}>{text(item.status)}</StatusBadge>
                    {canEdit && item.status !== 'done' && (
                      <>
                        {' '}
                        <button type="button" aria-pressed={item.id === selectedId} onClick={() => setSelectedId(item.id)}>
                          {text('handle')}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {canEdit && selected !== undefined && (
        <RepairActions
          key={selected.id}
          request={selected}
          employees={options.data?.employees ?? []}
          disabled={action.isPending}
          onAssign={(order) => action.run(() => api.assign(selected.id, order))}
          onComplete={(result) => action.run(() => api.complete(selected.id, result))}
        />
      )}
    </section>
  )
}
