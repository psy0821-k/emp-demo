import { MATCH_MODES } from '../../configs/match-modes'
import { useSearchText } from '../../locales/search-text'
import type { MatchMode } from '../../types/search-types'

interface MatchSelectProps {
  value: MatchMode
  onChange: (match: MatchMode) => void
}

/** 일치 조건 선택칸. 사용할 수 있는 조건이 하나면 그리지 않는다 */
export function MatchSelect({ value, onChange }: MatchSelectProps) {
  const text = useSearchText()
  if (MATCH_MODES.length < 2) return null
  return (
    <select
      aria-label={text('match')}
      value={value}
      onChange={(event) => {
        const selected = MATCH_MODES.find((mode) => mode === event.target.value)
        if (selected !== undefined) onChange(selected)
      }}
    >
      {MATCH_MODES.map((mode) => (
        <option key={mode} value={mode}>
          {text(mode)}
        </option>
      ))}
    </select>
  )
}
