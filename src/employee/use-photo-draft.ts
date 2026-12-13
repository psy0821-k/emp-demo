/** 폼이 들고 있는 사진 변경(증명사진을 고르지 않은 경우에는 항상 비어 있다) */
export interface PhotoDraft {
  file: File | undefined
  removed: boolean
  select: (file: File) => void
  markRemoved: () => void
  reset: () => void
  apply: (employeeId: string) => Promise<'ok' | 'failed'>
}

const EMPTY: PhotoDraft = {
  file: undefined,
  removed: false,
  select: () => undefined,
  markRemoved: () => undefined,
  reset: () => undefined,
  apply: () => Promise.resolve('ok'),
}

/** 증명사진을 고르지 않은 경우: 아무것도 하지 않는다 */
export function usePhotoDraft(): PhotoDraft {
  return EMPTY
}
