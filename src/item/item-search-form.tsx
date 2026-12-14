import { useState } from 'react'
import type { FormEvent } from 'react'
import { SEARCH_KEY } from '../list-query/conditions'
import { useUrlConditions } from '../list-query/use-url-conditions'
import { useItemConditions } from './item-conditions'
import { ITEM_TYPE_OPTIONS } from './item-fields'
import { TYPE_FILTERS } from './item-status'
import { useItemText } from './item-text'

interface SearchInputProps {
  initial: string
  onSearch: (keyword: string) => void
}

function SearchInput({ initial, onSearch }: SearchInputProps) {
  const text = useItemText()
  const [draft, setDraft] = useState(initial)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSearch(draft.trim())
  }

  return (
    <form onSubmit={submit} role="search">
      <label>
        {text('searchLabel')}{' '}
        <input
          type="search"
          name="keyword"
          value={draft}
          placeholder={text('searchHint')}
          onChange={(event) => setDraft(event.target.value)}
        />
      </label>{' '}
      <button type="submit">{text('searchButton')}</button>
    </form>
  )
}

/** 품목 검색창과 유형 선택. 검색어는 주소의 `q`에 담고, 뒤로 가기로 주소가 바뀌면 입력칸도 따라간다 */
export function ItemSearchForm() {
  const text = useItemText()
  const { params, apply } = useUrlConditions()
  const { type, setType } = useItemConditions()
  const current = params.get(SEARCH_KEY)?.trim() ?? ''
  return (
    <>
      <SearchInput key={current} initial={current} onSearch={(keyword) => apply({ [SEARCH_KEY]: keyword })} />
      <label>
        {text('typeLabel')}{' '}
        <select value={type} onChange={(event) => setType(TYPE_FILTERS.find((filter) => filter === event.target.value) ?? 'all')}>
          {TYPE_FILTERS.map((filter) => (
            <option key={filter} value={filter}>
              {filter === 'all' ? text('typeAll') : (ITEM_TYPE_OPTIONS.find((option) => option.value === filter)?.label ?? filter)}
            </option>
          ))}
        </select>
      </label>
    </>
  )
}
