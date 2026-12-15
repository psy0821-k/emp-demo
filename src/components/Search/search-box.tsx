import { MatchSelect } from './match-select'
import { useSearchText } from '../../locales/search-text'
import { useSearchDraft } from '../../hooks/useSearchDraft'

interface SearchBoxProps {
  label?: string | undefined
  placeholder?: string | undefined
}

/** 버튼이나 Enter로 실행하는 검색창 */
export function SearchBox({ label, placeholder }: SearchBoxProps) {
  const { draft, setDraft, commit } = useSearchDraft()
  const text = useSearchText()

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        commit(draft, 'push')
      }}
    >
      <MatchSelect value={draft.match} onChange={(match) => setDraft({ ...draft, match })} />
      <input
        type="search"
        aria-label={label ?? text('keyword')}
        placeholder={placeholder}
        value={draft.keyword}
        onChange={(event) => setDraft({ ...draft, keyword: event.target.value })}
      />
      <button type="submit">{text('submit')}</button>
    </form>
  )
}
