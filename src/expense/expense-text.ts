import type { ExpenseText, ExpenseTextKey } from './expense-text-keys'

const MESSAGES: Record<ExpenseTextKey, string> = {
  myTitle: "내 경비",
  paymentTitle: "지급 처리",
  budgetTitle: "예산",
  howToClaim: "경비는 결재의 지출 양식으로 청구합니다. 최종 승인되면 여기에 나타납니다.",
  month: "조회 월",
  total: "합계",
  usedAt: "사용일",
  requester: "신청자",
  title: "제목",
  category: "항목",
  amount: "금액",
  receipt: "영수증",
  status: "상태",
  waiting: "지급 대기",
  paid: "지급 완료",
  pay: "지급",
  paidDate: "지급일",
  confirmPay: "지급 완료로 바꾸면 되돌릴 수 없습니다.",
  confirm: "지급 완료",
  cancel: "취소",
  budget: "연간 예산",
  used: "사용액",
  remaining: "남은 금액",
  over: "초과",
  editBudget: "예산 수정",
  prevYear: "이전 해",
  nextYear: "다음 해",
  save: "저장",
  saved: "저장했습니다.",
  loading: "불러오는 중입니다.",
  loadFailed: "불러오지 못했습니다.",
  actionFailed: "처리하지 못했습니다. 다시 시도해 주세요.",
  empty: "경비가 없습니다.",
}

export const expenseText: ExpenseText = (key) => MESSAGES[key]

/** 경비 화면 문구 */
export function useExpenseText(): ExpenseText {
  return expenseText
}
