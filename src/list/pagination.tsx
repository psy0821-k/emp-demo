import { getPageItems } from './page-params'
import { usePaginationText } from './pagination-text'

interface PaginationProps {
  page: number
  /** 아직 모르면(처음 받는 중, 실패) 현재 페이지까지만 보여 주어 이전으로 갈 수 있게 한다 */
  totalPages: number | undefined
  onPageChange: (page: number) => void
  label?: string | undefined
}

interface PageButtonProps {
  text: string
  target: number
  isDisabled: boolean
  isCurrent?: boolean | undefined
  onPageChange: (page: number) => void
}

/** disabled 대신 aria-disabled를 써서 누른 버튼의 포커스가 사라지지 않게 한다 */
function PageButton({ text, target, isDisabled, isCurrent, onPageChange }: PageButtonProps) {
  return (
    <button
      type="button"
      aria-disabled={isDisabled}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={() => {
        if (!isDisabled) onPageChange(target)
      }}
    >
      {text}
    </button>
  )
}

/** 이전, 다음과 페이지 번호 */
export function Pagination({ page, totalPages, onPageChange, label }: PaginationProps) {
  const text = usePaginationText()
  const last = totalPages ?? page
  const current = Math.min(page, last)

  return (
    <nav className="emp-pagination" aria-label={label ?? text('navigation')}>
      <PageButton
        text={text('previous')}
        target={current - 1}
        isDisabled={current <= 1}
        onPageChange={onPageChange}
      />
      {getPageItems(current, last).map((item) =>
        typeof item === 'number' ? (
          <PageButton
            key={item}
            text={String(item)}
            target={item}
            isDisabled={false}
            isCurrent={item === current}
            onPageChange={onPageChange}
          />
        ) : (
          <span key={item} aria-hidden="true">
            …
          </span>
        ),
      )}
      <PageButton
        text={text('next')}
        target={current + 1}
        isDisabled={current >= last}
        onPageChange={onPageChange}
      />
    </nav>
  )
}
