import type { AppointmentText, AppointmentTextKey } from './appointment-text-keys'

const MESSAGES: Record<AppointmentTextKey, string> = {
  pageTitle: '인사 발령',
  formTitle: '발령 등록',
  employees: '발령할 직원',
  employee: '직원',
  allEmployees: '전체 직원',
  date: '발령일',
  newDepartment: '새 부서',
  newPosition: '새 직급',
  noChange: '변경 없음',
  reason: '사유',
  before: '이전',
  after: '이후',
  status: '상태',
  scheduled: '예정',
  applied: '반영됨',
  register: '발령 등록',
  cancel: '취소',
  errRequired: '직원과 발령일을 고르고, 새 부서나 새 직급을 골라 주세요.',
  saved: '저장했습니다.',
  loading: '불러오는 중입니다.',
  loadFailed: '불러오지 못했습니다.',
  actionFailed: '처리하지 못했습니다. 발령일과 직원을 확인해 주세요.',
  empty: '발령 기록이 없습니다.',
}

export const appointmentText: AppointmentText = (key) => MESSAGES[key]

/** 발령 화면 문구 */
export function useAppointmentText(): AppointmentText {
  return appointmentText
}
