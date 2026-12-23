import { NOTIFICATION_MAX_RETRY_MS, NOTIFICATION_RETRY_MS } from '../configs/limits'

export interface StreamHandlers {
  onOpen: () => void
  onData: (data: string) => void
  onError: () => void
}

interface ConnectOptions {
  issueTicket: () => Promise<string>
  /** 연결을 열고, 닫는 함수를 돌려준다 */
  open: (ticket: string, handlers: StreamHandlers) => () => void
  onData: (data: string) => void
  onOpen: () => void
  /** 다시 시도해도 소용없는 오류(권한 없음 등) */
  isFatal: (error: unknown) => boolean
}

/**
 * 알림 연결을 유지한다. 끊기면 새 티켓을 받아 간격을 늘려 가며 다시 연결한다.
 * 돌려주는 함수를 부르면 멈춘다
 */
export function connectStream({ issueTicket, open, onData, onOpen, isFatal }: ConnectOptions): () => void {
  let isStopped = false
  let delay = NOTIFICATION_RETRY_MS
  let timer: ReturnType<typeof setTimeout> | undefined
  let close: (() => void) | undefined

  const retry = () => {
    close?.()
    close = undefined
    if (isStopped) return
    timer = setTimeout(() => void start(), delay)
    delay = Math.min(delay * 2, NOTIFICATION_MAX_RETRY_MS)
  }

  const start = async () => {
    let ticket: string
    try {
      ticket = await issueTicket()
    } catch (error) {
      if (!isFatal(error)) retry()
      return
    }
    if (isStopped) return
    close = open(ticket, {
      onData,
      onError: retry,
      onOpen: () => {
        delay = NOTIFICATION_RETRY_MS
        onOpen()
      },
    })
  }

  void start()

  return () => {
    isStopped = true
    clearTimeout(timer)
    close?.()
  }
}
