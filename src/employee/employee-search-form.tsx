import { useState } from 'react'
import type { FormEvent } from 'react'
import { SEARCH_KEY } from '../list-query/conditions'
import { useUrlConditions } from '../list-query/use-url-conditions'
import { useEmployeeText } from './employee-text'

interface SearchInputProps {
  initial: string
  onSearch: (keyword: string) => void
}

function SearchInput({ initial, onSearch }: SearchInputProps) {
  const text = useEmployeeText()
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

/** 직원 검색창. 검색어는 주소의 `q`에 담고, 뒤로 가기로 주소가 바뀌면 입력칸도 따라간다 */
export function EmployeeSearchForm() {
  const { params, apply } = useUrlConditions()
  const current = params.get(SEARCH_KEY)?.trim() ?? ''
  return <SearchInput key={current} initial={current} onSearch={(keyword) => apply({ [SEARCH_KEY]: keyword })} />
}
