import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useItemText } from '../../locales/item-text'
import type { Item } from '../../types/item-types'
import { useItemApi } from '../../hooks/useItems'
import { ITEMS_KEY } from '../../configs/query-keys'

interface ActiveActionProps {
  item: Item
  /** 처리 결과 안내(성공, 거부)를 화면에 보이는 곳으로 넘긴다 */
  onDone: (message: string) => void
}

/**
 * 품목 폐지와 다시 사용. 지우지 않고 사용 여부만 바꾼다. 폐지는 확인을 거치고 처리 중에는 다시 누를 수 없다.
 * 서버가 거부하면 원인 안내 후 최신 정보를 다시 받는다.
 */
export function ActiveAction({ item, onDone }: ActiveActionProps) {
  const text = useItemText()
  const api = useItemApi()
  const queryClient = useQueryClient()
  const [isAsking, setIsAsking] = useState(false)
  const [isBusy, setIsBusy] = useState(false)
  const next = !item.active

  const run = async () => {
    if (isBusy) return
    setIsBusy(true)
    try {
      await api.setActive(item.id, next)
      onDone(text(next ? 'reopenDone' : 'closeDone'))
    } catch {
      onDone(text('activeRefused'))
    } finally {
      setIsBusy(false)
      setIsAsking(false)
      await queryClient.invalidateQueries({ queryKey: ITEMS_KEY })
    }
  }

  // 다시 사용은 되돌리기 쉬워 확인 없이 바로 처리한다
  if (next) {
    return (
      <button type="button" disabled={isBusy} onClick={() => void run()}>
        {text(isBusy ? 'busy' : 'reopen')}
      </button>
    )
  }
  if (!isAsking) {
    return (
      <button type="button" onClick={() => setIsAsking(true)}>
        {text('close')}
      </button>
    )
  }
  return (
    <span role="alertdialog" aria-label={text('close')}>
      {text('closeQuestion')}{' '}
      <button type="button" disabled={isBusy} onClick={() => void run()}>
        {text(isBusy ? 'busy' : 'closeConfirm')}
      </button>{' '}
      <button type="button" disabled={isBusy} onClick={() => setIsAsking(false)}>
        {text('cancel')}
      </button>
    </span>
  )
}
