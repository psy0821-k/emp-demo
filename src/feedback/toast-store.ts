export type ToastKind = 'success' | 'error' | 'info' | 'warning'

export interface ToastOptions {
  /** 화면에 머무는 시간(ms). 0이면 직접 닫을 때까지 둔다. 기본은 오류만 0, 나머지는 4초 */
  durationMs?: number | undefined
}

export interface ToastItem {
  id: number
  kind: ToastKind
  message: string
  durationMs: number
}

/** 동시에 보이는 토스트의 최대 개수. 넘치면 대기했다가 자리가 나면 올라온다 */
export const MAX_VISIBLE_TOASTS = 3

export const DEFAULT_TOAST_DURATION_MS = 4000

/** 종류와 지정값으로 표시 시간을 정한다. 잘못된 값은 종류별 기본값을 쓴다 */
export function resolveToastDuration(kind: ToastKind, durationMs?: number): number {
  const isValid = durationMs !== undefined && Number.isFinite(durationMs) && durationMs >= 0
  if (isValid) return durationMs
  return kind === 'error' ? 0 : DEFAULT_TOAST_DURATION_MS
}

/** 화면에 보일 토스트. 나머지는 대기한다 */
export function visibleToasts(items: readonly ToastItem[]): readonly ToastItem[] {
  return items.slice(0, MAX_VISIBLE_TOASTS)
}

/** React 밖에서도 부를 수 있는 토스트 상태. useSyncExternalStore로 읽는다 */
export function createToastStore() {
  let items: readonly ToastItem[] = []
  let nextId = 1
  const listeners = new Set<() => void>()

  function update(next: readonly ToastItem[]): void {
    items = next
    listeners.forEach((listener) => listener())
  }

  return {
    subscribe(listener: () => void): () => void {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    getSnapshot: (): readonly ToastItem[] => items,
    add(kind: ToastKind, message: string, options: ToastOptions = {}): number {
      const id = nextId
      nextId += 1
      update([...items, { id, kind, message, durationMs: resolveToastDuration(kind, options.durationMs) }])
      return id
    },
    dismiss(id: number): void {
      if (!items.some((item) => item.id === id)) return
      update(items.filter((item) => item.id !== id))
    },
    clear(): void {
      if (items.length === 0) return
      update([])
    },
  }
}

export type ToastStore = ReturnType<typeof createToastStore>
