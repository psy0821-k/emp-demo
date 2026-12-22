import { translateLabel } from '../../i18n/translate-label'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { createSupplyApi } from '../../services/supply-api'
import { useSupplyText } from '../../locales/supply-text'

const currentMonth = () => new Date().toLocaleDateString('sv-SE').slice(0, 7)

/** 한 달 동안 부서별로 지급한 수량 */
export function SupplyUsage({ api }: { api: ReturnType<typeof createSupplyApi> }) {
  const text = useSupplyText()
  const [month, setMonth] = useState(currentMonth)
  const usage = useQuery({ queryKey: ['supplies', 'usage', month], queryFn: ({ signal }) => api.usage(month, signal) })

  return (
    <>
      <h3>{text('usageTitle')}</h3>
      <label>
        {text('month')} <input type="month" value={month} onChange={(event) => setMonth(event.target.value || currentMonth())} />
      </label>
      {usage.isError && <p role="alert">{text('loadFailed')}</p>}
      {usage.data?.items.length === 0 && <p className="emp-empty">{text('noUsage')}</p>}
      {usage.data !== undefined && usage.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">{text('department')}</th>
                <th scope="col">{text('item')}</th>
                <th scope="col">{text('quantity')}</th>
              </tr>
            </thead>
            <tbody>
              {usage.data.items.map((row) => (
                <tr key={`${row.departmentName} ${row.itemName}`}>
                  <td>{translateLabel(row.departmentName)}</td>
                  <td>{row.itemName}</td>
                  <td className="emp-num">{row.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
