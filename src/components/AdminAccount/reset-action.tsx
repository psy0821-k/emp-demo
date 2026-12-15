import { useMemo } from 'react'
import { useAdminAccountConnection } from '../../contexts/AdminAccountContext'
import { useAdminAccountText } from '../../locales/admin-account-text'
import type { AccountActionProps } from '../../types/admin-account-types'
import { ConfirmAction } from './confirm-action'
import { createPasswordResetApi } from '../../services/password-reset-api'

/** 비밀번호 초기화. 임시 비밀번호는 서버가 사용자에게 전달하며 화면은 비밀번호를 받지도 보이지도 않는다 */
export function ResetAction({ account, onChanged }: AccountActionProps) {
  const text = useAdminAccountText()
  const { client, basePath } = useAdminAccountConnection()
  const api = useMemo(() => createPasswordResetApi(client, { basePath }), [client, basePath])
  return (
    <ConfirmAction
      label={text('resetPassword')}
      question={text('confirmReset')}
      run={() => api.reset(account.id)}
      onDone={() => onChanged(text('resetDone'))}
    />
  )
}
