import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { findReceiveError } from '../../inventory/inventory-logic'
import { useInventoryText } from '../../inventory/inventory-text'
import type { ReceiveValues } from '../../inventory/inventory-types'
import { useInventoryApi } from '../../hooks/useInventory'
import { INVENTORY_KEY } from '../../configs/query-keys'

const EMPTY: ReceiveValues = {
  itemId: '',
  lotNumber: '',
  manufactureDate: '',
  expiryDate: '',
  quantity: '',
  warehouseId: '',
  locationId: '',
  partnerId: '',
  reason: '',
}

/**
 * 입고 등록. 입력은 화면에서 먼저 검사하지만(편의) 수량 계산과 최종 검증은 서버가 한다.
 * 처리 중에는 다시 제출할 수 없고, 성공하면 폼을 비운다.
 */
export function StockReceivePage() {
  const text = useInventoryText()
  const api = useInventoryApi()
  const queryClient = useQueryClient()
  // 발주 목록에서 넘어오면 그 발주의 품목과 남은 수량을 채운다
  const [params, setParams] = useSearchParams()
  const orderId = params.get('order') ?? undefined
  const [values, setValues] = useState<ReceiveValues>(() => ({
    ...EMPTY,
    itemId: params.get('item') ?? '',
    quantity: params.get('quantity') ?? '',
  }))
  const [message, setMessage] = useState<{ kind: 'error' | 'done'; text: string } | null>(null)
  const items = useQuery({ queryKey: [...INVENTORY_KEY, 'item-options'], queryFn: ({ signal }) => api.items(signal) })
  const warehouses = useQuery({ queryKey: [...INVENTORY_KEY, 'warehouses'], queryFn: ({ signal }) => api.warehouses(signal) })
  const receive = useMutation({
    mutationFn: (submitted: ReceiveValues) => api.receive(submitted),
    onSuccess: async () => {
      setValues(EMPTY)
      setParams({}, { replace: true })
      setMessage({ kind: 'done', text: text('receiveDone') })
      await queryClient.invalidateQueries({ queryKey: INVENTORY_KEY })
    },
    onError: () => setMessage({ kind: 'error', text: text('actionFailed') }),
  })

  const set = (key: keyof ReceiveValues, value: string) => setValues((current) => ({ ...current, [key]: value }))
  const activeWarehouses = (warehouses.data ?? []).filter((warehouse) => warehouse.active)
  const locations =
    activeWarehouses.find((warehouse) => warehouse.id === values.warehouseId)?.locations.filter((location) => location.active) ?? []
  const loadFailed = items.isError || warehouses.isError

  const submit = () => {
    if (receive.isPending) return
    const error = findReceiveError(values)
    if (error !== undefined) {
      setMessage({ kind: 'error', text: text(error) })
      return
    }
    setMessage(null)
    receive.mutate({ ...values, orderId })
  }

  return (
    <section aria-labelledby="receive-title">
      <PageHeader titleId="receive-title" title={text('receiveTitle')} />
      {loadFailed && <p role="alert">{text('loadFailed')}</p>}
      {orderId !== undefined && <p role="status">{text('receiveForOrder')}</p>}
      <form
        className="emp-op-form emp-panel"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <p>
          <label>
            {text('item')}{' '}
            <select value={values.itemId} disabled={orderId !== undefined} onChange={(event) => set('itemId', event.target.value)}>
              <option value="">{text('chooseItem')}</option>
              {(items.data?.items ?? []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.itemCode})
                </option>
              ))}
            </select>
          </label>
        </p>
        <p>
          <label>
            {text('lotNumber')} <input value={values.lotNumber} maxLength={30} onChange={(event) => set('lotNumber', event.target.value)} />
          </label>{' '}
          <label>
            {text('manufactureDate')}{' '}
            <input type="date" value={values.manufactureDate} onChange={(event) => set('manufactureDate', event.target.value)} />
          </label>{' '}
          <label>
            {text('expiryDate')} <input type="date" value={values.expiryDate} onChange={(event) => set('expiryDate', event.target.value)} />
          </label>
        </p>
        <p>
          <label>
            {text('quantity')}{' '}
            <input inputMode="numeric" value={values.quantity} maxLength={7} onChange={(event) => set('quantity', event.target.value)} />
          </label>
        </p>
        <p>
          <label>
            {text('warehouse')}{' '}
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
            {text('location')}{' '}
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
            {text('partnerOptional')}{' '}
            <input value={values.partnerId} maxLength={64} onChange={(event) => set('partnerId', event.target.value)} />
          </label>{' '}
          <label>
            {text('reason')} <input value={values.reason} maxLength={200} onChange={(event) => set('reason', event.target.value)} />
          </label>
        </p>
        <p role={message?.kind === 'error' ? 'alert' : 'status'}>{message?.text ?? ''}</p>
        <button type="submit" disabled={receive.isPending}>
          {text(receive.isPending ? 'busy' : 'receiveSubmit')}
        </button>
      </form>
    </section>
  )
}
