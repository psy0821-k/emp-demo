import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useItemText } from '../../locales/item-text'
import type { ItemTextKey } from '../../locales/item-text-keys'
import { ITEMS_KEY } from '../../configs/query-keys'

interface ActiveToggleProps {
  active: boolean
  /** 폐지, 다시 사용 요청. 서버가 거부하면 던진다 */
  send: (active: boolean) => Promise<unknown>
  /** 폐지 전에 묻는 문구 */
  question: ItemTextKey
  /** 쓰기 권한이 있을 때만 버튼이 보인다. 화면 편의일 뿐이며 서버가 최종으로 검증한다 */
  canEdit: boolean
  /** 서버가 거부했을 때(사용 중인 품목이 있는 분류 폐지 등) */
  onFailed: () => void
  /** 접근 가능한 이름에 붙일 대상 이름 */
  subject: string
}

/** 분류, 단위의 폐지와 다시 사용. 폐지는 확인을 거치고 요청 중에는 버튼을 막는다 */
export function ActiveToggle({ active, send, question, canEdit, onFailed, subject }: ActiveToggleProps) {
  const text = useItemText()
  const queryClient = useQueryClient()
  const [confirming, setConfirming] = useState(false)
  const mutation = useMutation({
    mutationFn: send,
    onError: onFailed,
    onSettled: async () => {
      setConfirming(false)
      await queryClient.invalidateQueries({ queryKey: ITEMS_KEY })
    },
  })
  if (!canEdit) return null

  if (!active) {
    return (
      <button type="button" aria-label={`${subject} ${text('reopen')}`} disabled={mutation.isPending} onClick={() => mutation.mutate(true)}>
        {text('reopen')}
      </button>
    )
  }
  if (!confirming) {
    return (
      <button type="button" aria-label={`${subject} ${text('close')}`} onClick={() => setConfirming(true)}>
        {text('close')}
      </button>
    )
  }
  return (
    <span role="group" aria-label={text('closeConfirm')}>
      {text(question)}{' '}
      <button type="button" disabled={mutation.isPending} onClick={() => mutation.mutate(false)}>
        {text('closeConfirm')}
      </button>{' '}
      <button type="button" onClick={() => setConfirming(false)}>
        {text('cancel')}
      </button>
    </span>
  )
}
