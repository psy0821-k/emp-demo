import { useEffect, useState, useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'
import { useFeedbackText } from './feedback-text'
import { toastStore } from './toast'
import { visibleToasts } from './toast-store'
import type { ToastItem, ToastKind } from './toast-store'

const KIND_ICONS: Record<ToastKind, string> = {
  success: '✓',
  error: '✕',
  info: 'i',
  warning: '!',
}

const KIND_COLORS: Record<ToastKind, string> = {
  success: 'var(--emp-color-success, #15803d)',
  error: 'var(--emp-color-danger, #b91c1c)',
  info: 'var(--emp-color-info, #1d4ed8)',
  warning: 'var(--emp-color-warning, #b45309)',
}

const REGION_STYLE: CSSProperties = {
  position: 'fixed',
  right: 16,
  bottom: 16,
  zIndex: 1100,
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  width: 'min(360px, calc(100vw - 32px))',
}

/** 눈에는 보이지 않고 화면 낭독기만 읽는 글 */
const HIDDEN_STYLE: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
}

function ToastView({ item }: { item: ToastItem }) {
  const text = useFeedbackText()
  const [isPaused, setIsPaused] = useState(false)
  const { id, kind, message, durationMs } = item

  // 마우스를 올리거나 초점이 있으면 멈추고, 벗어나면 처음부터 다시 센다
  useEffect(() => {
    if (durationMs === 0 || isPaused) return undefined
    const timer = setTimeout(() => toastStore.dismiss(id), durationMs)
    return () => clearTimeout(timer)
  }, [id, durationMs, isPaused])

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 8,
        padding: '10px 12px',
        borderRadius: 8,
        border: `1px solid ${KIND_COLORS[kind]}`,
        background: 'Canvas',
        color: 'CanvasText',
        boxShadow: '0 4px 12px var(--emp-color-shadow, rgba(0, 0, 0, 0.18))',
      }}
    >
      <span aria-hidden="true" style={{ color: KIND_COLORS[kind], fontWeight: 700 }}>
        {KIND_ICONS[kind]}
      </span>
      <span style={{ flex: 1, overflowWrap: 'anywhere' }}>
        <span style={HIDDEN_STYLE}>{text(kind)}: </span>
        {message}
      </span>
      <button type="button" aria-label={text('close')} onClick={() => toastStore.dismiss(id)}>
        <span aria-hidden="true">×</span>
      </button>
    </div>
  )
}

/**
 * 토스트를 그리는 자리. 앱 최상단에 한 번만 둔다.
 * 오류는 즉시(assertive), 나머지는 차례를 기다려(polite) 화면 낭독기가 읽는다.
 */
export function ToastHost() {
  const items = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot, toastStore.getSnapshot)
  const visible = visibleToasts(items)
  const alerts = visible.filter((item) => item.kind === 'error')
  const notices = visible.filter((item) => item.kind !== 'error')

  return (
    <div style={REGION_STYLE}>
      <div role="alert" aria-live="assertive" style={{ display: 'contents' }}>
        {alerts.map((item) => (
          <ToastView key={item.id} item={item} />
        ))}
      </div>
      <div role="status" aria-live="polite" style={{ display: 'contents' }}>
        {notices.map((item) => (
          <ToastView key={item.id} item={item} />
        ))}
      </div>
    </div>
  )
}
