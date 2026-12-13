export type PaginationTextKey =
  | 'navigation'
  | 'previous'
  | 'next'
  | 'pageSize'
  | 'total'

/** count는 전체 개수 */
export type PaginationText = (key: PaginationTextKey, values?: { count: number }) => string
