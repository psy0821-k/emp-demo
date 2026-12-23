import { buildUrl } from '../api/request-url'
import { NOTIFICATION_PATHS } from '../configs/approval-config'
import { notificationTicketSchema } from '../types/notification-types'
import type { HttpClient } from '../types/api-types'
import type { StreamHandlers } from '../utils/notification-stream'

/** 실시간 알림. EventSource는 헤더를 보낼 수 없어 일회용 티켓을 받아 연결한다 */
export function createNotificationApi(client: HttpClient, baseUrl: string) {
  return {
    async issueTicket() {
      return notificationTicketSchema.parse(await client.post(NOTIFICATION_PATHS.ticket)).ticket
    },
    open(ticket: string, { onOpen, onData, onError }: StreamHandlers) {
      const source = new EventSource(buildUrl(baseUrl, NOTIFICATION_PATHS.stream, { ticket }))
      source.onopen = onOpen
      source.onerror = onError
      source.addEventListener('approval', (event: MessageEvent<string>) => onData(event.data))
      return () => source.close()
    },
  }
}
