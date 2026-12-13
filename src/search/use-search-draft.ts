import { useState } from 'react'
import { useResetCount } from '../list-query/reset-signal'
import { useUrlConditions } from '../list-query/use-url-conditions'
import type { HistoryMode } from '../list-query/use-url-conditions'
import { MATCH_MODES } from './match-modes'
import { readSearchCondition, toSearchChanges } from './search-query'
import type { SearchCondition } from './search-types'

function isSameCondition(left: SearchCondition, right: SearchCondition): boolean {
  return left.keyword === right.keyword && left.match === right.match
}

/** URL에 반영했을 때 다시 읽게 되는 조건 */
function toAppliedCondition({ keyword, match }: SearchCondition): SearchCondition {
  const trimmed = keyword.trim()
  return { keyword: trimmed, match: trimmed === '' ? MATCH_MODES[0] : match }
}

/**
 * 입력 중인 검색 조건과 URL의 조건을 맞춘다.
 * 뒤로 가기나 초기화처럼 밖에서 URL이 바뀌면 입력을 URL에 맞추고,
 * 직접 반영한 변경이면 입력(공백 포함)을 그대로 둔다.
 * 초기화하면 아직 반영하지 않은 입력도 비운다.
 */
export function useSearchDraft() {
  const { params, apply } = useUrlConditions()
  const applied = readSearchCondition(params)
  const [draft, setDraft] = useState(applied)
  const [seen, setSeen] = useState(applied)
  const [pending, setPending] = useState<SearchCondition>()
  const resetCount = useResetCount()
  const [seenReset, setSeenReset] = useState(resetCount)

  if (seenReset !== resetCount) {
    setSeenReset(resetCount)
    setPending(undefined)
    setDraft({ keyword: '', match: MATCH_MODES[0] })
  }

  if (!isSameCondition(seen, applied)) {
    setSeen(applied)
    setPending(undefined)
    if (pending === undefined || !isSameCondition(pending, applied)) setDraft(applied)
  }

  const commit = (next: SearchCondition, history: HistoryMode) => {
    const target = toAppliedCondition(next)
    if (isSameCondition(target, applied)) return
    setPending(target)
    apply(toSearchChanges(next), history)
  }

  return { draft, setDraft, commit }
}
