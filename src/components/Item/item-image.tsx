import type { Item } from '../../types/item-types'

interface ItemImageProps {
  item: Item
  canEdit: boolean
}

/** 대표 이미지를 고르지 않은 경우: 상세에 이미지가 없다 */
export const ItemImage: (props: ItemImageProps) => null = () => null
