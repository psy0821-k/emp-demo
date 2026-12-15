import type { BulkRunResult } from '../types/bulk-types'

function unique(ids: readonly string[]): string[] {
  return [...new Set(ids)]
}

/**
 * 서버가 돌려준 결과를 요청한 id 기준으로 정리한다.
 * 요청하지 않은 id는 버리고, 성공으로 확인되지 않은 id(누락, 성공과 실패 양쪽에 있는 id)는 실패로 본다.
 */
export function summarizeResult(requested: readonly string[], result: BulkRunResult): BulkRunResult {
  const failedSet = new Set(result.failed)
  const succeededSet = new Set(result.succeeded)
  const ids = unique(requested)
  return {
    succeeded: ids.filter((id) => succeededSet.has(id) && !failedSet.has(id)),
    failed: ids.filter((id) => !succeededSet.has(id) || failedSet.has(id)),
  }
}

/** 실행이 통째로 실패했을 때의 결과 */
export function failAll(requested: readonly string[]): BulkRunResult {
  return { succeeded: [], failed: unique(requested) }
}

/** 최대 건수를 넘었는지. 최대 건수가 없거나 이상한 값(NaN, 0 이하)이면 제한하지 않는다 */
export function exceedsLimit(count: number, maxItems: number | undefined): boolean {
  if (maxItems === undefined || !Number.isFinite(maxItems) || maxItems <= 0) return false
  return count > maxItems
}
