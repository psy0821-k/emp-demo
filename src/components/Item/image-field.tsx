import type { Item } from '../../types/item-types'
import type { ImageDraft } from '../../hooks/useImageDraft'

interface ImageFieldProps {
  item: Item | null
  draft: ImageDraft
}

/** 대표 이미지를 고르지 않은 경우: 폼에 이미지 입력칸이 없다 */
export const ImageField: (props: ImageFieldProps) => null = () => null
