import { expiryStatus, findFirstExpiring } from '../../utils/inventory-logic'
import { useInventoryText } from '../../locales/inventory-text'
import type { StockChoice } from '../../hooks/useStockChoice'
import { todayKey } from '../../utils/date-key'

/** 품목과 재고(제조번호, 위치)를 고른다. 먼저 만료되는 재고를 표시해 선입선출을 안내한다(강제하지 않는다) */
export function StockPicker({ choice }: { choice: StockChoice }) {
  const text = useInventoryText()
  const today = todayKey()
  const first = findFirstExpiring(choice.stocks, today)
  const selected = choice.stock
  const isExpired = selected !== undefined && expiryStatus(selected.expiryDate, today) === 'expired'
  const isNotFirst = selected !== undefined && first !== undefined && !isExpired && first.expiryDate < selected.expiryDate

  return (
    <>
      {choice.loadFailed && <p role="alert">{text('loadFailed')}</p>}
      <p>
        <label>
          {text('item')}{' '}
          <select value={choice.itemId} onChange={(event) => choice.chooseItem(event.target.value)}>
            <option value="">{text('chooseItem')}</option>
            {choice.items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.itemCode})
              </option>
            ))}
          </select>
        </label>
      </p>
      <p>
        <label>
          {text('stockLine')}{' '}
          <select value={choice.stockId} onChange={(event) => choice.chooseStock(event.target.value)}>
            <option value="">{text('chooseStock')}</option>
            {choice.stocks.map((stock) => (
              <option key={stock.id} value={stock.id}>
                {stock.lotNumber} · {stock.expiryDate} · {stock.warehouseName} {stock.locationName} · {text('quantity')} {stock.quantity}
                {stock.id === first?.id ? ` · ${text('recommendFirst')}` : ''}
              </option>
            ))}
          </select>
        </label>
      </p>
      {choice.loaded && choice.stocks.length === 0 && <p role="status">{text('noStock')}</p>}
      {isExpired && <p role="alert">{text('warnExpired')}</p>}
      {isNotFirst && <p role="status">{text('warnNotFirst')}</p>}
    </>
  )
}
