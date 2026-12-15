/** 전체 쪽 수. 항목이 없어도 1쪽이다 */
export function totalPages(total: number, pageSize: number): number {
  if (!Number.isFinite(total) || !Number.isFinite(pageSize) || pageSize <= 0 || total <= 0) return 1
  return Math.ceil(total / pageSize)
}
