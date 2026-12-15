import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { useState } from 'react'
import { findTransferError } from '../../inventory/inventory-logic'
import { useInventoryText } from '../../inventory/inventory-text'
import type { TransferValues } from '../../inventory/inventory-types'
import { StockPicker } from '../../inventory/stock-picker'
import { useInventoryApi } from '../../hooks/useInventory'
import { useStockAction } from '../../hooks/useStockAction'
import { useStockChoice } from '../../hooks/useStockChoice'
import { INVENTORY_KEY } from '../../configs/query-keys'

const EMPTY: Omit<TransferValues, 'stockId'> = { quantity: '', warehouseId: '', locationId: '', reason: '' }

/** 재고 이동. 같은 제조번호를 다른 창고·위치로 옮긴다. 출발지 재고를 넘길 수 없다 */
export function StockTransferPage() {
  const text = useInventoryText()
  const api = useInventoryApi()
  const choice = useStockChoice()
  const [values, setValues] = useState(EMPTY)
  const action = useStockAction('transferDone', () => {
    choice.reset()
    setValues(EMPTY)
  })
  const warehouses = useQuery({ queryKey: [...INVENTORY_KEY, 'warehouses'], queryFn: ({ signal }) => api.warehouses(signal) })
  const activeWarehouses = (warehouses.data ?? []).filter((warehouse) => warehouse.active)
  const locations =
    activeWarehouses.find((warehouse) => warehouse.id === values.warehouseId)?.locations.filter((location) => location.active) ?? []
  const set = (key: keyof typeof EMPTY, value: string) => setValues((current) => ({ ...current, [key]: value }))

  return (
    <section aria-labelledby="transfer-title">
      <PageHeader titleId="transfer-title" title={text('transferTitle')} />
      {warehouses.isError && <p role="alert">{text('loadFailed')}</p>}
      <form
        className="emp-op-form emp-panel"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          const submitted = { ...values, stockId: choice.stockId }
          const destination = locations.find((location) => location.id === values.locationId)?.name
          action.submit(findTransferError(submitted, choice.stock, destination), () => api.transfer(submitted))
        }}
      >
        <StockPicker choice={choice} />
        <p>
          <label>
            {text('quantity')}{' '}
            <input inputMode="numeric" value={values.quantity} maxLength={7} onChange={(event) => set('quantity', event.target.value)} />
          </label>
        </p>
        <p>
          <label>
            {text('toWarehouse')}{' '}
            <select
              value={values.warehouseId}
              onChange={(event) => setValues((current) => ({ ...current, warehouseId: event.target.value, locationId: '' }))}
            >
              <option value="">{text('chooseWarehouse')}</option>
              {activeWarehouses.map((warehouse) => (
                <option key={warehouse.id} value={warehouse.id}>
                  {warehouse.name}
                </option>
              ))}
            </select>
          </label>{' '}
          <label>
            {text('toLocation')}{' '}
            <select value={values.locationId} onChange={(event) => set('locationId', event.target.value)}>
              <option value="">{text('chooseLocation')}</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </label>
        </p>
        <p>
          <label>
            {text('reason')} <input value={values.reason} maxLength={200} onChange={(event) => set('reason', event.target.value)} />
          </label>
        </p>
        <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
        <button type="submit" disabled={action.isPending}>
          {text(action.isPending ? 'busy' : 'transferSubmit')}
        </button>
      </form>
    </section>
  )
}
