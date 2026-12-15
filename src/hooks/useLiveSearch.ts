import { useEffect, useEffectEvent, useState } from 'react'
import { useResetCount } from '../list-query/reset-signal'
import type { HistoryMode } from './useUrlConditions'

import { DEFAULT_DELAY_MS } from '../configs/limits'
/**
 * 입력이 멈추면 검색하는 검색창의 상태. `applied`는 지금 검색에 쓰이는 검색어다.
 * 자동 검색은 `replace`, Enter나 버튼은 `push`로 알린다.
 * 뒤로 가기처럼 밖에서 `applied`가 바뀌면 입력칸이 따라가고, 직접 검색한 경우에는 입력(공백 포함)을 그대로 둔다.
 */
export function useLiveSearch(applied: string, onSearch: (keyword: string, history: HistoryMode) => void) {
  const [draft, setDraft] = useState(applied)
  const [seen, setSeen] = useState(applied)
  const [sent, setSent] = useState(applied)
  const resetCount = useResetCount()
  const [seenReset, setSeenReset] = useState(resetCount)

  if (seenReset !== resetCount) {
    setSeenReset(resetCount)
    setSent('')
    setDraft('')
  }

  if (seen !== applied) {
    setSeen(applied)
    if (applied !== sent) {
      setSent(applied)
      setDraft(applied)
    }
  }

  const commit = (history: HistoryMode) => {
    const keyword = draft.trim()
    if (keyword === applied) return
    setSent(keyword)
    onSearch(keyword, history)
  }

  const commitTyped = useEffectEvent(() => commit('replace'))

  // 입력이 바뀔 때마다 다시 기다리고, 멈추면 검색한다
  useEffect(() => {
    const timer = setTimeout(() => commitTyped(), DEFAULT_DELAY_MS)
    return () => clearTimeout(timer)
  }, [draft])

  return { draft, setDraft, submit: () => commit('push') }
}
