import type { Item } from '../../types/item-types'

interface ItemPartnerPricesProps {
  item: Item
  canEdit: boolean
}

/** 거래처별 단가를 고르지 않은 경우: 상세에 단가 구역이 없다 */
export const ItemPartnerPrices: (props: ItemPartnerPricesProps) => null = () => null
