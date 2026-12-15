import { useState } from 'react'
import type { FormEvent } from 'react'
import { useLiveSearch } from '../../hooks/useLiveSearch'
import { useUrlConditions } from '../../hooks/useUrlConditions'
import { useInventoryText } from '../../locales/inventory-text'

type TextFilterKey = 'item' | 'lot' | 'warehouse'
type FlagFilterKey = 'expiring' | 'shortage'

/** 주소의 조건 하나를 실시간 검색 입력칸에 연결한다 */
function useTextFilter(key: TextFilterKey) {
  const { params, apply } = useUrlConditions()
  return useLiveSearch(params.get(key)?.trim() ?? '', (value, history) => apply({ [key]: value }, history))
}

/** 누른 상태를 바로 보인다. 주소는 늦게 갱신되며, 뒤로 가기처럼 밖에서 바뀌면 따라간다 */
function FlagFilter({ filterKey, label }: { filterKey: FlagFilterKey; label: string }) {
  const { params, apply } = useUrlConditions()
  const applied = params.get(filterKey) === 'true'
  const [checked, setChecked] = useState(applied)
  const [seen, setSeen] = useState(applied)

  if (seen !== applied) {
    setSeen(applied)
    setChecked(applied)
  }

  return (
    <label>
      <input
        type="checkbox"
        name={filterKey}
        checked={checked}
        onChange={(event) => {
          setChecked(event.target.checked)
          apply({ [filterKey]: event.target.checked ? 'true' : undefined })
        }}
      />{' '}
      {label}
    </label>
  )
}

/** 현재고 필터. 글자는 입력이 멈추면, 체크박스는 누르면 바로 조회한다. Enter나 버튼은 글자 조건을 즉시 반영한다 */
export function StockFilterForm() {
  const text = useInventoryText()
  const { apply } = useUrlConditions()
  const item = useTextFilter('item')
  const lot = useTextFilter('lot')
  const warehouse = useTextFilter('warehouse')
  const textFilters = [
    { key: 'item', label: text('filterItem'), maxLength: 50, search: item },
    { key: 'lot', label: text('filterLot'), maxLength: 30, search: lot },
    { key: 'warehouse', label: text('filterWarehouse'), maxLength: 50, search: warehouse },
  ]
  const flagFilters: { key: FlagFilterKey; label: string }[] = [
    { key: 'expiring', label: text('filterExpiring') },
    { key: 'shortage', label: text('filterShortage') },
  ]

  // 세 조건을 한 번에 반영해 방문 기록이 하나만 생기게 한다
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    apply(Object.fromEntries(textFilters.map(({ key, search }) => [key, search.draft.trim()])))
  }

  return (
    <form className="emp-toolbar" role="search" onSubmit={submit}>
      {textFilters.map(({ key, label, maxLength, search }) => (
        <label key={key}>
          {label} <input name={key} maxLength={maxLength} value={search.draft} onChange={(event) => search.setDraft(event.target.value)} />
        </label>
      ))}
      {flagFilters.map(({ key, label }) => (
        <FlagFilter key={key} filterKey={key} label={label} />
      ))}
      <button type="submit">{text('search')}</button>
    </form>
  )
}
