import { useMemo } from 'react'
import { createAccountLockApi } from '../../services/account-lock-api'
import { useAdminAccountConnection } from '../../contexts/AdminAccountContext'
import { useAdminAccountText } from '../../locales/admin-account-text'
import type { AccountActionProps } from '../../types/admin-account-types'
import { ConfirmAction } from './confirm-action'

/** 계정 잠금과 잠금 해제. 본인과 마지막 관리자의 잠금은 서버가 최종으로 거부한다 */
export function LockAction({ account, onChanged }: AccountActionProps) {
  const text = useAdminAccountText()
  const { client, basePath } = useAdminAccountConnection()
  const api = useMemo(() => createAccountLockApi(client, { basePath }), [client, basePath])
  const unlocking = account.locked
  return (
    <ConfirmAction
      key={unlocking ? 'unlock' : 'lock'}
      label={text(unlocking ? 'unlock' : 'lock')}
      question={text(unlocking ? 'confirmUnlock' : 'confirmLock')}
      run={async () => {
        await (unlocking ? api.unlock(account.id) : api.lock(account.id))
      }}
      onDone={() => onChanged(text(unlocking ? 'unlockedDone' : 'lockedDone'))}
    />
  )
}
