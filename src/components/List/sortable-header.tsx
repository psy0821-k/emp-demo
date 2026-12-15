import { nextSort, toAriaSort } from '../../utils/sort-params'
import type { SortState } from '../../utils/sort-params'

const SORT_MARK = { ascending: ' ▲', descending: ' ▼', none: '' } as const

interface SortableHeaderProps {
  label: string
  /** 정렬 기준 열 이름. 없으면 정렬 버튼 없이 제목만 보인다 */
  sortKey?: string | undefined
  sort: SortState | undefined
  onSortChange: (sort: SortState | undefined) => void
}

/** 표의 열 제목 칸. 정렬할 수 있는 열은 눌러서 오름차순, 내림차순, 해제로 바꾼다 */
export function SortableHeader({ label, sortKey, sort, onSortChange }: SortableHeaderProps) {
  if (sortKey === undefined) return <th scope="col">{label}</th>
  const ariaSort = toAriaSort(sort, sortKey)
  return (
    <th scope="col" aria-sort={ariaSort}>
      <button type="button" onClick={() => onSortChange(nextSort(sort, sortKey))}>
        {label}
        <span aria-hidden="true">{SORT_MARK[ariaSort]}</span>
      </button>
    </th>
  )
}
