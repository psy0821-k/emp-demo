import { usePaginationText } from '../../locales/pagination-text'

interface PageSizeSelectProps {
  size: number
  options: readonly number[]
  onSizeChange: (size: number) => void
  label?: string | undefined
}

/** 페이지당 개수. 바꾸면 1페이지로 돌아간다 */
export function PageSizeSelect({ size, options, onSizeChange, label }: PageSizeSelectProps) {
  const text = usePaginationText()
  return (
    <label>
      {label ?? text('pageSize')}{' '}
      <select value={size} onChange={(event) => onSizeChange(Number(event.target.value))}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  )
}
