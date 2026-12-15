import type { FormEvent } from 'react'
import { useLiveSearch } from '../../hooks/useLiveSearch'
import { useUrlConditions } from '../../hooks/useUrlConditions'
import type { HistoryMode } from '../../hooks/useUrlConditions'
import { useItemConditions } from './item-conditions'
import { ITEM_TYPE_OPTIONS } from '../../types/item-field-types'
import { TYPE_FILTERS } from './item-status'
import { useItemText } from '../../locales/item-text'

import { SEARCH_KEY } from '../../configs/search-param-keys'
interface SearchInputProps {
  applied: string
  onSearch: (keyword: string, history: HistoryMode) => void
}

function SearchInput({ applied, onSearch }: SearchInputProps) {
  const text = useItemText()
  const { draft, setDraft, submit: search } = useLiveSearch(applied, onSearch)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    search()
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
      <SearchInput applied={current} onSearch={(keyword, history) => apply({ [SEARCH_KEY]: keyword }, history)} />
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
