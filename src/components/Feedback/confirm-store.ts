export interface ConfirmOptions {
  title: string
  message?: string | undefined
  /** 확인 버튼 문구. 없으면 기본 문구 */
  confirmLabel?: string | undefined
  /** 취소 버튼 문구. 없으면 기본 문구 */
  cancelLabel?: string | undefined
  /** 되돌릴 수 없는 동작이면 true. 확인 버튼을 위험 색으로 보이고 취소에 먼저 초점을 둔다 */
  danger?: boolean | undefined
  /** 확인을 누르면 실행한다. 끝날 때까지 버튼을 잠그고, 실패하면 닫지 않고 오류를 보인다 */
  onConfirm?: (() => Promise<void> | void) | undefined
}

export interface ConfirmState {
  options: ConfirmOptions
  /** onConfirm을 실행하는 중 */
  isPending: boolean
  /** 마지막 onConfirm이 실패했는지 */
  hasFailed: boolean
  /** 실패한 오류의 문구. Error가 아니면 없다 */
  errorMessage: string | undefined
}

interface OpenConfirm {
  state: ConfirmState
  settle: (isConfirmed: boolean) => void
}

/** React 밖에서도 부를 수 있는 확인 대화상자 상태. 한 번에 하나만 연다 */
export function createConfirmStore() {
  let current: OpenConfirm | null = null
  let snapshot: ConfirmState | null = null
  const listeners = new Set<() => void>()

  function publish(next: OpenConfirm | null): void {
    current = next
    snapshot = next === null ? null : next.state
    listeners.forEach((listener) => listener())
  }

  function patch(changes: Partial<ConfirmState>): void {
    if (current === null) return
    publish({ ...current, state: { ...current.state, ...changes } })
  }

  function close(isConfirmed: boolean): void {
    const closing = current
    publish(null)
    closing?.settle(isConfirmed)
  }

  return {
    subscribe(listener: () => void): () => void {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    getSnapshot: (): ConfirmState | null => snapshot,
    /** 대화상자를 열고 확인하면 true, 취소하면 false로 끝나는 약속을 돌려준다 */
    open(options: ConfirmOptions): Promise<boolean> {
      // 처리 중인 확인은 끝나기 전에 바꾸지 않는다. 새 요청은 열지 않고 취소로 돌려준다
      if (current?.state.isPending === true) return Promise.resolve(false)
      if (current !== null) close(false)
      return new Promise<boolean>((resolve) => {
        publish({
          state: { options, isPending: false, hasFailed: false, errorMessage: undefined },
          settle: resolve,
        })
      })
    },
    /** 확인. onConfirm이 있으면 끝날 때까지 기다리고, 실패하면 열어 둔다 */
    async accept(): Promise<void> {
      const target = current
      if (target === null || target.state.isPending) return
      const { onConfirm } = target.state.options
      if (onConfirm === undefined) {
        close(true)
        return
      }
      patch({ isPending: true, hasFailed: false, errorMessage: undefined })
      try {
        await onConfirm()
      } catch (error) {
        // 그 사이 다른 확인으로 바뀌었다면 건드리지 않는다
        if (current?.settle === target.settle) {
          patch({
            isPending: false,
            hasFailed: true,
            errorMessage: error instanceof Error ? error.message : undefined,
          })
        }
        return
      }
      if (current?.settle === target.settle) close(true)
    },
    /** 취소. 처리 중에는 무시한다 */
    cancel(): void {
      if (current === null || current.state.isPending) return
      close(false)
    },
  }
}

export type ConfirmStore = ReturnType<typeof createConfirmStore>
