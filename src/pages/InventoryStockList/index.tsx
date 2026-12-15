import { useSearchParams } from 'react-router'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { PageSizeSelect } from '../../list/page-size-select'
import { Pagination } from '../../list/pagination'
import { TotalCount } from '../../list/total-count'
import { usePagination } from '../../list/use-pagination'
import { SortableHeader } from '../../list-sort/sortable-header'
import { toSortQuery } from '../../list-sort/sort-params'
import { useListSort } from '../../list-sort/use-list-sort'
import { daysUntil, expiryStatus, isBelowSafety, todayText } from '../../inventory/inventory-logic'
import { useInventoryText } from '../../inventory/inventory-text'
import { StockExcel } from '../../inventory/stock-excel'
import type { Stock } from '../../inventory/inventory-types'
import { INVENTORY_KEY, useInventoryApi } from '../../inventory/use-inventory'

const SORT_KEYS = ['itemName', 'lotNumber', 'expiryDate', 'quantity']
const FILTER_KEYS = ['item', 'lot', 'warehouse'] as const
const PAGE_KEY = 'page'

/** 현재고 조회. 조건과 정렬, 쪽은 주소에 담긴다. 유효기간 임박과 안전재고 미달을 표시한다 */
export function StockListPage() {
  const text = useInventoryText()
  const api = useInventoryApi()
  const [params, setParams] = useSearchParams()
  const { sort, setSort } = useListSort(SORT_KEYS)
  const today = todayText()
  const expiring = params.get('expiring') === 'true'
  const shortage = params.get('shortage') === 'true'
  const query = {
    ...Object.fromEntries(FILTER_KEYS.flatMap((key) => (params.get(key)?.trim() ? [[key, params.get(key)!.trim()]] : []))),
    ...(expiring ? { expiring: 'true' } : {}),
    ...(shortage ? { shortage: 'true' } : {}),
    ...toSortQuery(sort),
  }
  const stocks = usePagination<Stock>({
    queryKey: [...INVENTORY_KEY, 'stocks'],
    query,
    fetchPage: (request, signal) => api.stocks(request, signal),
  })

  const submit = (form: HTMLFormElement) => {
    const data = new FormData(form)
    setParams((current) => {
      const next = new URLSearchParams(current)
      next.delete(PAGE_KEY)
      for (const key of FILTER_KEYS) {
        const value = String(data.get(key) ?? '').trim()
        if (value === '') next.delete(key)
        else next.set(key, value)
      }
      for (const key of ['expiring', 'shortage']) {
        if (data.get(key) === 'on') next.set(key, 'true')
        else next.delete(key)
      }
      return next
    })
  }

  return (
    <section aria-labelledby="stock-title">
      <PageHeader titleId="stock-title" title={text('stockTitle')} />
      <form
        className="emp-toolbar"
        key={params.toString()}
        onSubmit={(event) => {
          event.preventDefault()
          submit(event.currentTarget)
        }}
      >
        <label>
          {text('filterItem')} <input name="item" maxLength={50} defaultValue={params.get('item') ?? ''} />
        </label>
        <label>
          {text('filterLot')} <input name="lot" maxLength={30} defaultValue={params.get('lot') ?? ''} />
        </label>
        <label>
          {text('filterWarehouse')} <input name="warehouse" maxLength={50} defaultValue={params.get('warehouse') ?? ''} />
        </label>
        <label>
          <input type="checkbox" name="expiring" defaultChecked={expiring} /> {text('filterExpiring')}
        </label>
        <label>
          <input type="checkbox" name="shortage" defaultChecked={shortage} /> {text('filterShortage')}
        </label>
        <button type="submit">{text('search')}</button>
      </form>

      <StockExcel query={query} />
      <TotalCount totalCount={stocks.totalCount} />
      {stocks.isPending && <p role="status">{text('loading')}</p>}
      {stocks.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={stocks.retry}>
            {text('retry')}
          </button>
        </div>
      )}
      {!stocks.isError && stocks.totalCount === 0 && <p className="emp-empty">{text('empty')}</p>}
      {!stocks.isError && stocks.items.length > 0 && (
        <div className="emp-table-wrap">
          <table aria-busy={stocks.isPrevious} style={{ opacity: stocks.isPrevious ? 0.5 : 1 }}>
            <thead>
              <tr>
                <th scope="col">{text('itemCode')}</th>
                <SortableHeader label={text('itemName')} sortKey="itemName" sort={sort} onSortChange={setSort} />
                <SortableHeader label={text('lotNumber')} sortKey="lotNumber" sort={sort} onSortChange={setSort} />
                <SortableHeader label={text('expiryDate')} sortKey="expiryDate" sort={sort} onSortChange={setSort} />
                <th scope="col">{text('warehouse')}</th>
                <th scope="col">{text('location')}</th>
                <SortableHeader label={text('quantity')} sortKey="quantity" sort={sort} onSortChange={setSort} />
                <th scope="col">{text('safetyStock')}</th>
              </tr>
            </thead>
            <tbody>
              {stocks.items.map((stock) => {
                const status = expiryStatus(stock.expiryDate, today)
                const days = daysUntil(stock.expiryDate, today)
                return (
                  <tr key={stock.id}>
                    <td>{stock.itemCode}</td>
                    <td>{stock.itemName}</td>
                    <td>{stock.lotNumber}</td>
                    <td>
                      {stock.expiryDate} {status === 'expired' && <StatusBadge tone="danger">{text('badgeExpired')}</StatusBadge>}
                      {status === 'soon' && days !== undefined && (
                        <StatusBadge tone="warn">
                          {text('badgeSoon')} ({text('daysLeft', { count: days })})
                        </StatusBadge>
                      )}
                      {status === 'unknown' && <StatusBadge>{text('badgeUnknown')}</StatusBadge>}
                    </td>
                    <td>{stock.warehouseName}</td>
                    <td>{stock.locationName}</td>
                    <td className="emp-num">{stock.quantity}</td>
                    <td>
                      {stock.safetyStock ?? '-'} {isBelowSafety(stock) && <StatusBadge tone="danger">{text('badgeShortage')}</StatusBadge>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      <div className="emp-list-footer">
        <PageSizeSelect size={stocks.size} options={stocks.sizeOptions} onSizeChange={stocks.setSize} />
        <Pagination page={stocks.page} totalPages={stocks.totalPages} onPageChange={stocks.setPage} />
      </div>
    </section>
  )
}
