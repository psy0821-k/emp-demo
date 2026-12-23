import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { connectStream } from './notification-stream'
import type { StreamHandlers } from './notification-stream'

function setup(issueTicket = vi.fn(async () => 'ticket')) {
  const opened: StreamHandlers[] = []
  const close = vi.fn()
  const onData = vi.fn()
  const onOpen = vi.fn()
  const stop = connectStream({
    issueTicket,
    open: (_ticket, handlers) => {
      opened.push(handlers)
      return close
    },
    onData,
    onOpen,
    isFatal: (error) => error === 'forbidden',
  })
  return { issueTicket, opened, close, onData, onOpen, stop }
}

const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms)

describe('알림 연결', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('받은 내용을 전달한다', async () => {
    const { opened, onData, onOpen } = setup()
    await wait(0)
    opened[0]?.onOpen()
    opened[0]?.onData('내용')
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(onData).toHaveBeenCalledWith('내용')
  })

  it('끊기면 닫고 새 티켓으로 다시 연결하며, 간격을 두 배씩 늘린다', async () => {
    const { issueTicket, opened, close } = setup()
    await wait(0)
    opened[0]?.onError()
    expect(close).toHaveBeenCalledTimes(1)
    await wait(1000)
    expect(issueTicket).toHaveBeenCalledTimes(2)
    opened[1]?.onError()
    await wait(1999)
    expect(issueTicket).toHaveBeenCalledTimes(2)
    await wait(1)
    expect(issueTicket).toHaveBeenCalledTimes(3)
  })

  it('권한이 없으면 다시 시도하지 않는다', async () => {
    const { issueTicket } = setup(vi.fn(async () => Promise.reject('forbidden')))
    await wait(60_000)
    expect(issueTicket).toHaveBeenCalledTimes(1)
  })

  it('일시적인 오류면 다시 시도한다', async () => {
    const { issueTicket } = setup(vi.fn(async () => Promise.reject('network')))
    await wait(1000)
    expect(issueTicket).toHaveBeenCalledTimes(2)
  })

  it('멈춘 뒤에는 연결하지 않는다', async () => {
    const { opened, stop } = setup()
    stop()
    await wait(60_000)
    expect(opened).toHaveLength(0)
  })
})
