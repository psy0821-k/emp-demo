import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { useState } from 'react'
import { parseSafetyStock } from '../../inventory/inventory-logic'
import { useInventoryText } from '../../inventory/inventory-text'
import { useInventoryApi } from '../../hooks/useInventory'
import { useStockAction } from '../../hooks/useStockAction'
import { INVENTORY_KEY } from '../../configs/query-keys'

/** 품목별 안전재고 설정. 전체 재고가 이 수량에 못 미치면 현재고 화면에 표시된다. 품목 모듈은 바꾸지 않는다 */
export function SafetyStockPage() {
  const text = useInventoryText()
  const api = useInventoryApi()
  const [itemId, setItemId] = useState('')
  const [value, setValue] = useState('')
  const items = useQuery({ queryKey: [...INVENTORY_KEY, 'item-options'], queryFn: ({ signal }) => api.items(signal) })
  const action = useStockAction('safetyDone', () => {
    setItemId('')
    setValue('')
  })

  return (
    <section aria-labelledby="safety-title">
      <PageHeader titleId="safety-title" title={text('safetyTitle')} />
      {items.isError && <p role="alert">{text('loadFailed')}</p>}
      <form
        className="emp-op-form emp-panel"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          const safetyStock = parseSafetyStock(value)
          const error = itemId === '' ? 'errItem' : safetyStock === undefined ? 'errSafety' : undefined
          action.submit(error, () => api.setSafetyStock(itemId, safetyStock ?? null))
        }}
      >
        <p>
          <label>
            {text('item')}{' '}
            <select value={itemId} onChange={(event) => setItemId(event.target.value)}>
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
            {text('safetyValue')}{' '}
            <input inputMode="numeric" value={value} maxLength={7} onChange={(event) => setValue(event.target.value)} />
          </label>
        </p>
        <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
        <button type="submit" disabled={action.isPending}>
          {text(action.isPending ? 'busy' : 'save')}
        </button>
      </form>
    </section>
  )
}
