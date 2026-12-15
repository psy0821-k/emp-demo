import { useState } from 'react'
import type { MaintenanceOptions, RepairRequest, WorkOrder } from '../../services/maintenance-api'
import { useMaintenanceText } from '../../locales/maintenance-text'

interface RepairActionsProps {
  request: RepairRequest
  employees: MaintenanceOptions['employees']
  disabled: boolean
  onAssign: (order: WorkOrder) => void
  onComplete: (result: string) => void
}

/** 접수 한 건의 처리: 작업 지시, 지시한 뒤에는 완료 */
export function RepairActions({ request, employees, disabled, onAssign, onComplete }: RepairActionsProps) {
  const text = useMaintenanceText()
  const [order, setOrder] = useState<WorkOrder>({ workerId: '', dueDate: '', instruction: '' })
  const [result, setResult] = useState('')
  const change = (next: Partial<WorkOrder>) => setOrder((current) => ({ ...current, ...next }))

  return (
    <div className="emp-panel">
      <h3>
        {request.assetNumber} {request.assetName}: {request.symptom}
      </h3>
      <form
        className="emp-op-form emp-flow"
        onSubmit={(event) => {
          event.preventDefault()
          onAssign(order)
        }}
      >
        <label>
          {text('worker')}{' '}
          <select value={order.workerId} onChange={(event) => change({ workerId: event.target.value })}>
            <option value="">{text('choose')}</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>
        </label>{' '}
        <label>
          {text('dueDate')} <input type="date" value={order.dueDate} onChange={(event) => change({ dueDate: event.target.value })} />
        </label>{' '}
        <label>
          {text('instruction')}{' '}
          <input maxLength={200} value={order.instruction} onChange={(event) => change({ instruction: event.target.value })} />
        </label>{' '}
        <button type="submit" disabled={disabled || order.workerId === '' || order.dueDate === ''}>
          {text('assign')}
        </button>
      </form>
      {request.status === 'assigned' && (
        <form
          className="emp-op-form emp-flow"
          onSubmit={(event) => {
            event.preventDefault()
            onComplete(result)
          }}
        >
          <label>
            {text('result')} <input maxLength={200} value={result} onChange={(event) => setResult(event.target.value)} />
          </label>{' '}
          <button type="submit" disabled={disabled || result.trim() === ''}>
            {text('complete')}
          </button>
        </form>
      )}
    </div>
  )
}
