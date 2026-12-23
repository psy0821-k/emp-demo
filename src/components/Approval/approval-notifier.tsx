import { useEffect, useMemo } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../../api/api-error'
import { authSession } from '../../auth/auth-instance'
import { APPROVAL_KEY } from '../../configs/query-keys'
import { useApprovalConnection } from '../../contexts/ApprovalContext'
import { useAuth } from '../../hooks/useAuth'
import { useApprovalText } from '../../locales/approval-text'
import { createNotificationApi } from '../../services/notification-api'
import { approvalNoticeSchema } from '../../types/notification-types'
import type { ApprovalNotice } from '../../types/notification-types'
import { connectStream } from '../../utils/notification-stream'
import { toast } from '../Feedback/toast'

const NOTICE_KEYS = {
  requested: 'noticeRequested',
  approved: 'noticeApproved',
  rejected: 'noticeRejected',
  withdrawn: 'noticeWithdrawn',
} as const

/** 로그인 사용자가 볼 권한이 없거나 알림을 지원하지 않는 서버 */
const UNSUPPORTED_STATUSES = [401, 403, 404]

function readNotice(data: string): ApprovalNotice | undefined {
  try {
    return approvalNoticeSchema.safeParse(JSON.parse(data)).data
  } catch {
    return undefined
  }
}

/** 결재 알림을 받아 토스트를 띄우고 결재 목록을 다시 받는다. 화면에는 아무것도 그리지 않는다 */
export function ApprovalNotifier() {
  const { client } = useApprovalConnection()
  // 계정이 바뀌면 이전 계정의 연결을 닫고 다시 연결한다
  const userId = useAuth().user?.id
  const api = useMemo(() => createNotificationApi(client, authSession.apiBaseUrl), [client])
  const queryClient = useQueryClient()
  const text = useApprovalText()

  useEffect(() => {
    if (userId === undefined) return
    // 연결이 끊긴 사이에 온 것도 반영되게 연결할 때도 다시 받는다
    const refresh = () => void queryClient.invalidateQueries({ queryKey: APPROVAL_KEY })
    return connectStream({
      issueTicket: api.issueTicket,
      open: api.open,
      onOpen: refresh,
      onData: (data) => {
        const notice = readNotice(data)
        if (notice === undefined) return
        toast.info(`${notice.number} ${notice.title} · ${text(NOTICE_KEYS[notice.type])}`)
        refresh()
      },
      isFatal: (error) => error instanceof ApiError && UNSUPPORTED_STATUSES.includes(error.status),
    })
  }, [api, queryClient, text, userId])

  return null
}
