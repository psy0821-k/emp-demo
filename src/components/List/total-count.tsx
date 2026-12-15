import { usePaginationText } from '../../locales/pagination-text'

/** 조건에 맞는 전체 개수 */
export function TotalCount({ totalCount }: { totalCount: number | undefined }) {
  const text = usePaginationText()
  // 안내 영역은 항상 두고 문구만 바꿔야 화면 낭독기가 읽는다
  return <p role="status">{totalCount === undefined ? '' : text('total', { count: totalCount })}</p>
}
