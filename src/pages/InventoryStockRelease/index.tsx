import { useState } from 'react'
import { PageHeader } from '../Header'
import { useSearchParams } from 'react-router'
import { StockPicker } from '../../components/Inventory'
import { findReleaseError } from '../../utils/inventory-logic'
import { useInventoryText } from '../../locales/inventory-text'
import type { ReleaseValues } from '../../types/inventory-types'
import { useInventoryApi } from '../../hooks/useInventory'
import { useStockAction } from '../../hooks/useStockAction'
import { useStockChoice } from '../../hooks/useStockChoice'
import { todayKey } from '../../utils/date-key'

const EMPTY: Omit<ReleaseValues, 'stockId'> = { quantity: '', partnerId: '', reason: '' }

/** 출고 등록. 남은 재고를 넘길 수 없고, 먼저 만료되는 재고를 안내한다. 최종 검증은 서버가 한다 */
export function StockReleasePage() {
  const text = useInventoryText()
  const api = useInventoryApi()
  // 수주 목록에서 넘어오면 그 주문의 품목과 남은 수량을 채운다
  const [params, setParams] = useSearchParams()
  const salesOrderId = params.get('salesOrder') ?? undefined
  const choice = useStockChoice(params.get('item') ?? '')
  const [values, setValues] = useState(() => ({ ...EMPTY, quantity: params.get('quantity') ?? '' }))
  const action = useStockAction('releaseDone', () => {
    choice.reset()
    setValues(EMPTY)
    setParams({}, { replace: true })
  })
  const set = (key: keyof typeof EMPTY, value: string) => setValues((current) => ({ ...current, [key]: value }))

  return (
    <section aria-labelledby="release-title">
      <PageHeader titleId="release-title" title={text('releaseTitle')} />
      {salesOrderId !== undefined && <p role="status">{text('releaseForOrder')}</p>}
      <form
        className="emp-op-form emp-panel"
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          const submitted = { ...values, stockId: choice.stockId, salesOrderId }
          action.submit(findReleaseError(submitted, choice.stock, todayKey()), () => api.release(submitted))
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
            {text('partnerOptional')}{' '}
            <input value={values.partnerId} maxLength={64} onChange={(event) => set('partnerId', event.target.value)} />
          </label>{' '}
          <label>
            {text('reason')} <input value={values.reason} maxLength={200} onChange={(event) => set('reason', event.target.value)} />
          </label>
        </p>
        <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
        <button type="submit" disabled={action.isPending}>
          {text(action.isPending ? 'busy' : 'releaseSubmit')}
        </button>
      </form>
    </section>
  )
}
