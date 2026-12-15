import { PageSizeSelect } from '../../list/page-size-select'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { Pagination } from '../../list/pagination'
import { TotalCount } from '../../list/total-count'
import { usePagination } from '../../hooks/usePagination'
import { MOVEMENT_TEXT } from '../../inventory/condition-text'
import { useInventoryText } from '../../inventory/inventory-text'
import type { Movement } from '../../inventory/inventory-types'
import { useInventoryApi } from '../../hooks/useInventory'
import { INVENTORY_KEY } from '../../configs/query-keys'

/** 입출고 이력(지우거나 고칠 수 없는 기록). 사유와 처리자는 글자로만 표시한다 */
export function MovementListPage() {
  const text = useInventoryText()
  const api = useInventoryApi()
  const movements = usePagination<Movement>({
    queryKey: [...INVENTORY_KEY, 'movements'],
    fetchPage: (request, signal) => api.movements(request, signal),
  })
  return (
    <section aria-labelledby="movement-title">
      <PageHeader titleId="movement-title" title={text('movementTitle')} />
      <TotalCount totalCount={movements.totalCount} />
      {movements.isPending && <p role="status">{text('loading')}</p>}
      {movements.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={movements.retry}>
            {text('retry')}
          </button>
        </div>
      )}
      {!movements.isError && movements.totalCount === 0 && <p className="emp-empty">{text('empty')}</p>}
      {!movements.isError && movements.items.length > 0 && (
        <div className="emp-table-wrap">
          <table aria-busy={movements.isPrevious} style={{ opacity: movements.isPrevious ? 0.5 : 1 }}>
            <thead>
              <tr>
                <th scope="col">{text('occurredAt')}</th>
                <th scope="col">{text('movementType')}</th>
                <th scope="col">{text('itemName')}</th>
                <th scope="col">{text('lotNumber')}</th>
                <th scope="col">{text('quantity')}</th>
                <th scope="col">{text('partner')}</th>
                <th scope="col">{text('actor')}</th>
                <th scope="col">{text('reason')}</th>
              </tr>
            </thead>
            <tbody>
              {movements.items.map((movement) => (
                <tr key={movement.id}>
                  <td>{movement.occurredAt}</td>
                  <td>
                    <StatusBadge tone="info">{text(MOVEMENT_TEXT[movement.type])}</StatusBadge>
                  </td>
                  <td>
                    {movement.itemName} ({movement.itemCode})
                  </td>
                  <td>{movement.lotNumber}</td>
                  <td className="emp-num">{movement.quantity}</td>
                  <td>{movement.partnerName ?? '-'}</td>
                  <td>{movement.actor}</td>
                  <td>{movement.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="emp-list-footer">
        <PageSizeSelect size={movements.size} options={movements.sizeOptions} onSizeChange={movements.setSize} />
        <Pagination page={movements.page} totalPages={movements.totalPages} onPageChange={movements.setPage} />
      </div>
    </section>
  )
}
