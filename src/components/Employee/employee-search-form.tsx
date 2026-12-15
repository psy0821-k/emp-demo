import type { FormEvent } from 'react'
import { useLiveSearch } from '../../hooks/useLiveSearch'
import { useUrlConditions } from '../../hooks/useUrlConditions'
import type { HistoryMode } from '../../hooks/useUrlConditions'
import { useEmployeeText } from '../../locales/employee-text'

import { SEARCH_KEY } from '../../configs/search-param-keys'
interface SearchInputProps {
  applied: string
  onSearch: (keyword: string, history: HistoryMode) => void
}

function SearchInput({ applied, onSearch }: SearchInputProps) {
  const text = useEmployeeText()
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

/** 직원 검색창. 검색어는 주소의 `q`에 담고, 뒤로 가기로 주소가 바뀌면 입력칸도 따라간다 */
export function EmployeeSearchForm() {
  const { params, apply } = useUrlConditions()
  const current = params.get(SEARCH_KEY)?.trim() ?? ''
  return <SearchInput applied={current} onSearch={(keyword, history) => apply({ [SEARCH_KEY]: keyword }, history)} />
}
