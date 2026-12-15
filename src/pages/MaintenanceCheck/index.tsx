import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { useState } from 'react'
import type { PlanValues } from '../../services/maintenance-api'
import { useMaintenanceText } from '../../maintenance/maintenance-text'
import { useMaintenanceAction, useMaintenanceApi, useMaintenanceOptions } from '../../hooks/useMaintenance'
import { TableHead } from '../../page-layout/table-head'
import { MAINTENANCE_KEY } from '../../configs/query-keys'

const COLUMNS = ['asset', 'checkName', 'interval', 'nextDate', 'lastCheck'] as const
const EMPTY: PlanValues = { assetId: '', title: '', intervalMonths: 3, nextDate: '' }

/** 정기 점검: 주기를 정해 두고, 완료하면 다음 점검일이 계산된다 */
export function CheckPage({ canEdit }: { canEdit: boolean }) {
  const text = useMaintenanceText()
  const api = useMaintenanceApi()
  const options = useMaintenanceOptions()
  const list = useQuery({ queryKey: [...MAINTENANCE_KEY, 'plans'], queryFn: ({ signal }) => api.plans(signal) })
  const action = useMaintenanceAction()
  const [values, setValues] = useState(EMPTY)
  const [note, setNote] = useState('')
  const change = (next: Partial<PlanValues>) => setValues((current) => ({ ...current, ...next }))
  const isComplete = values.assetId !== '' && values.title.trim() !== '' && values.nextDate !== '' && values.intervalMonths >= 1

  return (
    <section aria-labelledby="check-title">
      <PageHeader titleId="check-title" title={text('checkTitle')} />
      {canEdit && (
        <form
          className="emp-op-form emp-flow emp-panel"
          onSubmit={(event) => {
            event.preventDefault()
            action.run(
              () => api.addPlan(values),
              () => setValues(EMPTY),
            )
          }}
        >
          <label>
            {text('asset')}{' '}
            <select value={values.assetId} onChange={(event) => change({ assetId: event.target.value })}>
              <option value="">{text('choose')}</option>
              {(options.data?.assets ?? []).map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.name}
                </option>
              ))}
            </select>
          </label>{' '}
          <label>
            {text('checkName')} <input maxLength={60} value={values.title} onChange={(event) => change({ title: event.target.value })} />
          </label>{' '}
          <label>
            {text('interval')}{' '}
            <input
              type="number"
              min={1}
              max={60}
              value={values.intervalMonths}
              onChange={(event) => change({ intervalMonths: Number(event.target.value) })}
            />
          </label>{' '}
          <label>
            {text('firstDate')} <input type="date" value={values.nextDate} onChange={(event) => change({ nextDate: event.target.value })} />
          </label>{' '}
          <button type="submit" disabled={action.isPending || !isComplete}>
            {text('addCheck')}
          </button>
        </form>
      )}
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {canEdit && (
        <div className="emp-toolbar">
          <label>
            {text('checkNote')} <input maxLength={200} value={note} onChange={(event) => setNote(event.target.value)} />
          </label>
        </div>
      )}
      {list.isPending && <p role="status">{text('loading')}</p>}
      {(list.isError || options.isError) && <p role="alert">{text('loadFailed')}</p>}
      {list.data?.items.length === 0 && <p className="emp-empty">{text('noChecks')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {list.data.items.map((plan) => {
                const last = plan.logs.at(-1)
                return (
                  <tr key={plan.id}>
                    <td>
                      {plan.assetNumber} {plan.assetName}
                    </td>
                    <td>{plan.title}</td>
                    <td>{plan.intervalMonths}</td>
                    <td>
                      {plan.nextDate} {plan.isOverdue && <StatusBadge tone="danger">{text('overdue')}</StatusBadge>}
                    </td>
                    <td>
                      {last === undefined ? '' : `${last.date} ${last.note}`}
                      {canEdit && (
                        <span className="emp-row-actions">
                          <button
                            type="button"
                            disabled={action.isPending}
                            onClick={() =>
                              action.run(
                                () => api.completePlan(plan.id, note),
                                () => setNote(''),
                              )
                            }
                          >
                            {text('checkDone')}
                          </button>
                          <button
                            type="button"
                            className="emp-button--danger"
                            disabled={action.isPending}
                            onClick={() => action.run(() => api.removePlan(plan.id))}
                          >
                            {text('remove')}
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
