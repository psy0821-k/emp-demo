import { useState } from 'react'
import { useNavigate } from 'react-router'
import { SEARCH_ROUTE } from '../../configs/global-search-config'
import { useGlobalSearchText } from '../../locales/global-search-text'

/** 화면 위에 놓는 검색창. 입력하고 Enter를 누르면 검색 화면으로 간다 */
export function SearchBox() {
  const text = useGlobalSearchText()
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        if (keyword.trim() !== '') void navigate(`${SEARCH_ROUTE}?q=${encodeURIComponent(keyword.trim())}`)
      }}
    >
      <input
        type="search"
        aria-label={text('boxLabel')}
        placeholder={text('boxLabel')}
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
      />
    </form>
  )
}
