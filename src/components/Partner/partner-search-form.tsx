import type { FormEvent } from 'react'
import { useLiveSearch } from '../../hooks/useLiveSearch'
import { useUrlConditions } from '../../hooks/useUrlConditions'
import type { HistoryMode } from '../../hooks/useUrlConditions'
import { usePartnerConditions } from './partner-conditions'
import { TYPE_FILTERS, TYPE_TEXT } from './partner-status'
import { usePartnerText } from '../../locales/partner-text'

import { SEARCH_KEY } from '../../configs/search-param-keys'
interface SearchInputProps {
  applied: string
  onSearch: (keyword: string, history: HistoryMode) => void
}

function SearchInput({ applied, onSearch }: SearchInputProps) {
  const text = usePartnerText()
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

/** 거래처 검색창과 유형 선택. 검색어는 주소의 `q`에 담고, 뒤로 가기로 주소가 바뀌면 입력칸도 따라간다 */
export function PartnerSearchForm() {
  const text = usePartnerText()
  const { params, apply } = useUrlConditions()
  const { type, setType } = usePartnerConditions()
  const current = params.get(SEARCH_KEY)?.trim() ?? ''
  return (
    <>
      <SearchInput applied={current} onSearch={(keyword, history) => apply({ [SEARCH_KEY]: keyword }, history)} />
      <label>
        {text('typeLabel')}{' '}
        <select value={type} onChange={(event) => setType(TYPE_FILTERS.find((filter) => filter === event.target.value) ?? 'all')}>
          {TYPE_FILTERS.map((filter) => (
            <option key={filter} value={filter}>
              {text(TYPE_TEXT[filter])}
            </option>
          ))}
        </select>
      </label>
    </>
  )
}
