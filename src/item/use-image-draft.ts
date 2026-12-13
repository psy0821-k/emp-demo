/** 폼이 들고 있는 이미지 변경(대표 이미지를 고르지 않은 경우에는 항상 비어 있다) */
export interface ImageDraft {
  file: File | undefined
  removed: boolean
  select: (file: File) => void
  markRemoved: () => void
  reset: () => void
  apply: (itemId: string) => Promise<'ok' | 'failed'>
}

const EMPTY: ImageDraft = {
  file: undefined,
  removed: false,
  select: () => undefined,
  markRemoved: () => undefined,
  reset: () => undefined,
  apply: () => Promise.resolve('ok'),
}

/** 대표 이미지를 고르지 않은 경우: 아무것도 하지 않는다 */
export function useImageDraft(): ImageDraft {
  return EMPTY
}
