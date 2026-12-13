import type { ContractText, ContractTextKey } from './contract-text-keys'

const MESSAGES: Record<ContractTextKey, string> = {
  pageTitle: '계약 관리',
  newContract: '새 계약',
  editContract: '계약 정보 수정',
  title: '계약명',
  partner: '거래처',
  startDate: '시작일',
  endDate: '종료일',
  amount: '계약 금액',
  memo: '메모',
  save: '저장',
  period: '계약 기간',
  status: '상태',
  upcoming: '시작 전',
  active: '진행',
  expiring: '만료 예정',
  expired: '만료',
  terminated: '해지',
  all: '전체',
  empty: '계약이 없습니다.',
  back: '계약 목록',
  renew: '갱신',
  newEndDate: '새 종료일',
  newAmount: '새 계약 금액',
  terminate: '계약 해지',
  history: '이전 계약 기간',
  attachment: '계약서 파일',
  attach: '파일 올리기',
  download: '내려받기',
  noAttachment: '첨부한 파일이 없습니다.',
  errTooLarge: '파일은 1MB 이하만 올릴 수 있습니다.',
  errRead: '파일을 읽지 못했습니다.',
  choose: '선택',
  saved: '저장했습니다.',
  loading: '불러오는 중입니다.',
  loadFailed: '불러오지 못했습니다.',
  actionFailed: '처리하지 못했습니다. 입력한 내용을 확인해 주세요.',
}

export const contractText: ContractText = (key) => MESSAGES[key]

/** 계약 관리 화면 문구 */
export function useContractText(): ContractText {
  return contractText
}
