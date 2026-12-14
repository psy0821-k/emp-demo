import type { SupplyText, SupplyTextKey } from './supply-text-keys'

const MESSAGES: Record<SupplyTextKey, string> = {
  pageTitle: '부서별 공급',
  department: '부서',
  item: '품목',
  available: '지급 가능',
  quantity: '수량',
  note: '메모',
  request: '요청',
  choose: '선택',
  requestedAt: '요청일',
  requester: '요청자',
  status: '상태',
  requested: '대기',
  issued: '지급 완료',
  rejected: '반려',
  issue: '지급',
  reject: '반려',
  rejectReason: '반려 사유',
  usageTitle: '부서별 사용량',
  month: '월',
  noUsage: '지급한 물품이 없습니다.',
  loading: '불러오는 중입니다.',
  loadFailed: '불러오지 못했습니다.',
  actionFailed: '처리하지 못했습니다. 재고 수량을 확인해 주세요.',
  empty: '요청이 없습니다.',
}

export const supplyText: SupplyText = (key) => MESSAGES[key]

/** 부서 공급 화면 문구 */
export function useSupplyText(): SupplyText {
  return supplyText
}
