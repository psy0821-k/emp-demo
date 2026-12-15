import { useAdminAccountText } from '../../locales/admin-account-text'
import { totalPages } from './pagination'

interface PagerProps {
  page: number
  pageSize: number
  total: number
  onChange: (page: number) => void
  disabled?: boolean | undefined
}

/** 이전, 다음 쪽 이동. 현재 쪽을 글자로 알린다 */
export function Pager({ page, pageSize, total, onChange, disabled }: PagerProps) {
  const text = useAdminAccountText()
  const pages = totalPages(total, pageSize)
  return (
    <nav className="emp-pagination" aria-label={text('pagination')}>
      <button type="button" onClick={() => onChange(page - 1)} disabled={disabled === true || page <= 1}>
        {text('prevPage')}
      </button>
      <span aria-current="page">
        {page} / {pages}
      </span>
      <button type="button" onClick={() => onChange(page + 1)} disabled={disabled === true || page >= pages}>
        {text('nextPage')}
      </button>
    </nav>
  )
}
