import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { useState } from 'react'
import { Link } from 'react-router'
import { INVENTORY_ROUTES } from '../../inventory/inventory-config'
import { findOrderError, remainingQuantity } from '../../inventory/inventory-logic'
import { useInventoryText } from '../../inventory/inventory-text'
import type { OrderValues, PurchaseOrder } from '../../inventory/inventory-types'
import { useInventoryApi } from '../../hooks/useInventory'
import { useStockAction } from '../../hooks/useStockAction'
import { INVENTORY_KEY } from '../../configs/query-keys'

const EMPTY: OrderValues = { supplierName: '', itemId: '', quantity: '' }
const STATUS_KEYS = { open: 'orderOpen', done: 'orderDone', cancelled: 'orderCancelled' } as const

/** 입고 화면을 이 발주의 품목과 남은 수량이 채워진 채로 여는 주소 */
function receiveLink(order: PurchaseOrder): string {
  const query = new URLSearchParams({ order: order.id, item: order.itemId, quantity: String(remainingQuantity(order)) })
  return `${INVENTORY_ROUTES.receive}?${query.toString()}`
}

/** 발주 등록과 목록. 도착한 발주는 "입고"를 눌러 입고 화면에서 처리한다. 받은 수량은 서버가 계산한다 */
export function PurchaseOrderPage() {
  const text = useInventoryText()
  const api = useInventoryApi()
  const [values, setValues] = useState(EMPTY)
  const items = useQuery({ queryKey: [...INVENTORY_KEY, 'item-options'], queryFn: ({ signal }) => api.items(signal) })
  const orders = useQuery({ queryKey: [...INVENTORY_KEY, 'orders'], queryFn: ({ signal }) => api.orders(signal) })
  const create = useStockAction('orderSaved', () => setValues(EMPTY))
  const cancel = useStockAction('orderCancelDone', () => undefined)
  const set = (key: keyof OrderValues, value: string) => setValues((current) => ({ ...current, [key]: value }))

  return (
    <section aria-labelledby="order-title">
      <PageHeader titleId="order-title" title={text('orderTitle')} />
      <form
        className="emp-op-form emp-panel"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          create.submit(findOrderError(values), () => api.createOrder(values))
        }}
      >
        <p>
          <label>
            {text('supplierName')}{' '}
            <input value={values.supplierName} maxLength={50} onChange={(event) => set('supplierName', event.target.value)} />
          </label>
          <label>
            {text('item')}{' '}
            <select value={values.itemId} onChange={(event) => set('itemId', event.target.value)}>
              <option value="">{text('chooseItem')}</option>
              {(items.data?.items ?? []).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.itemCode})
                </option>
              ))}
            </select>
          </label>
          <label>
            {text('quantity')}{' '}
            <input inputMode="numeric" value={values.quantity} maxLength={7} onChange={(event) => set('quantity', event.target.value)} />
          </label>
          <button type="submit" disabled={create.isPending}>
            {text(create.isPending ? 'busy' : 'orderSubmit')}
          </button>
        </p>
        <p role={create.message?.kind === 'error' ? 'alert' : 'status'}>{create.message?.text ?? ''}</p>
      </form>
      <p role={cancel.message?.kind === 'error' ? 'alert' : 'status'}>{cancel.message?.text ?? ''}</p>
      {orders.isPending && <p role="status">{text('loading')}</p>}
      {orders.isError && <p role="alert">{text('loadFailed')}</p>}
      {orders.data?.items.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {orders.data !== undefined && orders.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <thead>
              <tr>
                {(
                  [
                    'orderNumber',
                    'orderedAt',
                    'supplierName',
                    'itemName',
                    'quantity',
                    'receivedQuantity',
                    'remainingQuantity',
                    'orderStatus',
                  ] as const
                ).map((key) => (
                  <th key={key} scope="col">
                    {text(key)}
                  </th>
                ))}
                <th scope="col">{text('orderActions')}</th>
              </tr>
            </thead>
            <tbody>
              {orders.data.items.map((order) => (
                <tr key={order.id}>
                  <td>{order.orderNumber}</td>
                  <td>{order.orderedAt}</td>
                  <td>{order.supplierName}</td>
                  <td>
                    {order.itemName} ({order.itemCode})
                  </td>
                  <td className="emp-num">{order.quantity}</td>
                  <td className="emp-num">{order.receivedQuantity}</td>
                  <td className="emp-num">{order.status === 'open' ? remainingQuantity(order) : '-'}</td>
                  <td>
                    <StatusBadge tone={order.status === 'open' ? 'info' : order.status === 'done' ? 'ok' : 'neutral'}>
                      {text(STATUS_KEYS[order.status])}
                    </StatusBadge>
                  </td>
                  <td>
                    {order.status === 'open' && (
                      <Link to={receiveLink(order)} className="emp-button">
                        {text('receiveSubmit')}
                      </Link>
                    )}{' '}
                    {order.status === 'open' && order.receivedQuantity === 0 && (
                      <button
                        type="button"
                        className="emp-button--danger"
                        disabled={cancel.isPending}
                        onClick={() => cancel.submit(undefined, () => api.cancelOrder(order.id))}
                      >
                        {text('orderCancel')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
