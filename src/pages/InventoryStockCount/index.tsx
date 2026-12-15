import { useState } from 'react'
import { PageHeader } from '../Header'
import { countDifference, findCountError } from '../../inventory/inventory-logic'
import { useInventoryText } from '../../inventory/inventory-text'
import type { CountValues } from '../../inventory/inventory-types'
import { StockPicker } from '../../inventory/stock-picker'
import { useInventoryApi } from '../../inventory/use-inventory'
import { useStockAction } from '../../inventory/use-stock-action'
import { useStockChoice } from '../../inventory/use-stock-choice'

const EMPTY: Omit<CountValues, 'stockId'> = { actualQuantity: '', reason: '' }

/** 재고 실사. 실제 수량을 넣으면 차이(실제 − 시스템)를 계산하고, 사유와 함께 확정하면 조정 이력이 남는다 */
export function StockCountPage() {
  const text = useInventoryText()
  const api = useInventoryApi()
  const choice = useStockChoice()
  const [values, setValues] = useState(EMPTY)
  const action = useStockAction('countDone', () => {
    choice.reset()
    setValues(EMPTY)
  })
  const set = (key: keyof typeof EMPTY, value: string) => setValues((current) => ({ ...current, [key]: value }))
  const difference = choice.stock === undefined ? undefined : countDifference(values.actualQuantity, choice.stock.quantity)

  return (
    <section aria-labelledby="count-title">
      <PageHeader titleId="count-title" title={text('countTitle')} />
      <form
        className="emp-op-form emp-panel"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          const submitted = { ...values, stockId: choice.stockId }
          const systemQuantity = choice.stock?.quantity ?? 0
          action.submit(findCountError(submitted, choice.stock), () => api.count(submitted, systemQuantity))
        }}
      >
        <StockPicker choice={choice} />
        <p>
          <label>
            {text('actualQuantity')}{' '}
            <input
              inputMode="numeric"
              value={values.actualQuantity}
              maxLength={7}
              onChange={(event) => set('actualQuantity', event.target.value)}
            />
          </label>{' '}
          <output>{difference === undefined ? '' : `${text('difference')}: ${difference > 0 ? '+' : ''}${difference}`}</output>
        </p>
        <p>
          <label>
            {text('countReason')} <input value={values.reason} maxLength={200} onChange={(event) => set('reason', event.target.value)} />
          </label>
        </p>
        <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
        <button type="submit" disabled={action.isPending}>
          {text(action.isPending ? 'busy' : 'countSubmit')}
        </button>
      </form>
    </section>
  )
}
