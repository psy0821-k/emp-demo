import type { HomeCardsText, HomeCardsTextKey } from './home-cards-text-keys'

const MESSAGES: Record<HomeCardsTextKey, string> = {
  title: '오늘 할 일',
  loading: '불러오는 중입니다.',
  loadFailed: '현황을 불러오지 못했습니다.',
  retry: '다시 시도',
  empty: '보여 줄 카드가 없습니다.',
  approvalTodo: '결재 대기',
  todayAppointment: '오늘 예약',
  lowStock: '재고 부족 품목',
  brokenAsset: '고장 자산',
  openRepair: '처리 전 고장 접수',
  overdueCheck: '점검 지연',
  followUp: '연락할 상담',
  supplyWaiting: '지급 대기 요청',
  expiringContract: '만료 예정 계약',
  overdueFacility: '점검이 지연된 시설',
}

export const homeCardsText: HomeCardsText = (key) => MESSAGES[key]

/** 대시보드 화면 문구 */
export function useHomeCardsText(): HomeCardsText {
  return homeCardsText
}
