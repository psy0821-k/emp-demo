import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { useState } from 'react'
import { findOrderError } from '../../inventory/inventory-logic'
import { useInventoryText } from '../../inventory/inventory-text'
import type { ReorderSuggestion } from '../../inventory/inventory-types'
import { useInventoryApi } from '../../hooks/useInventory'
import { useStockAction } from '../../hooks/useStockAction'
import { TableHead } from '../../page-layout/table-head'
import { INVENTORY_KEY } from '../../configs/query-keys'

const COLUMNS = ['itemName', 'safetyStock', 'reorderAvailable', 'reorderPending', 'reorderSuggested'] as const

/**
 * 발주 제안. 안전재고에 못 미치는 품목을 보여 주고, 거래처를 적어 승인하면 제안 수량으로 발주를 등록한다.
 * 승인 없이 자동으로 주문하지 않는다. canApprove가 거짓이면 목록만 보인다(서버가 최종으로 검증한다).
 */
export function ReorderPage({ canApprove }: { canApprove: boolean }) {
  const text = useInventoryText()
  const api = useInventoryApi()
  const [suppliers, setSuppliers] = useState<Record<string, string>>({})
  const suggestions = useQuery({ queryKey: [...INVENTORY_KEY, 'reorder'], queryFn: ({ signal }) => api.reorderSuggestions(signal) })
  const approve = useStockAction('orderSaved', () => undefined)

  const submit = (row: ReorderSuggestion) => {
    const values = { supplierName: suppliers[row.itemId] ?? '', itemId: row.itemId, quantity: String(row.suggestedQuantity) }
    approve.submit(findOrderError(values), () => api.createOrder(values))
  }

  return (
    <section aria-labelledby="reorder-title">
      <PageHeader titleId="reorder-title" title={text('reorderTitle')} />
      <p role={approve.message?.kind === 'error' ? 'alert' : 'status'}>{approve.message?.text ?? ''}</p>
      {suggestions.isPending && <p role="status">{text('loading')}</p>}
      {suggestions.isError && <p role="alert">{text('loadFailed')}</p>}
      {suggestions.data?.items.length === 0 && <p className="emp-empty">{text('reorderEmpty')}</p>}
      {suggestions.data !== undefined && suggestions.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text}>
              {canApprove && <th scope="col">{text('orderActions')}</th>}
            </TableHead>
            <tbody>
              {suggestions.data.items.map((row) => (
                <tr key={row.itemId}>
                  <td>
                    {row.itemName} ({row.itemCode})
                  </td>
                  <td className="emp-num">{row.safetyStock}</td>
                  <td className="emp-num">{row.availableQuantity}</td>
                  <td className="emp-num">{row.pendingQuantity}</td>
                  <td className="emp-num">
                    <strong>{row.suggestedQuantity}</strong>
                  </td>
                  {canApprove && (
                    <td>
                      <input
                        aria-label={`${row.itemName} ${text('supplierName')}`}
                        placeholder={text('supplierName')}
                        value={suppliers[row.itemId] ?? ''}
                        maxLength={50}
                        onChange={(event) => setSuppliers((current) => ({ ...current, [row.itemId]: event.target.value }))}
                      />{' '}
                      <button type="button" disabled={approve.isPending} onClick={() => submit(row)}>
                        {text('reorderApprove')}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
