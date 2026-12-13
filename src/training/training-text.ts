import type { TrainingText, TrainingTextKey } from './training-text-keys'

const MESSAGES: Record<TrainingTextKey, string> = {
  pageTitle: '교육 과정',
  statusTitle: '필수 교육 미이수자',
  title: '과정 이름',
  date: '교육일',
  capacity: '정원',
  required: '필수 교육',
  approval: '확정 방식',
  auto: '바로 확정',
  manager: '담당자 승인',
  addCourse: '과정 등록',
  seats: '확정/정원',
  open: '신청 현황',
  employee: '직원',
  enroll: '수강 신청',
  status: '상태',
  pending: '승인 대기',
  confirmed: '확정',
  rejected: '반려',
  completed: '수료',
  approve: '승인',
  reject: '반려하기',
  complete: '수료 처리',
  full: '정원이 찼습니다.',
  noCourses: '등록된 교육 과정이 없습니다.',
  noEnrollments: '신청한 직원이 없습니다.',
  noMissing: '미이수자가 없습니다.',
  missingCourses: '듣지 않은 과정',
  choose: '선택',
  saved: '저장했습니다.',
  loading: '불러오는 중입니다.',
  loadFailed: '불러오지 못했습니다.',
  actionFailed: '처리하지 못했습니다. 입력한 내용을 확인해 주세요.',
}

export const trainingText: TrainingText = (key) => MESSAGES[key]

/** 교육 화면 문구 */
export function useTrainingText(): TrainingText {
  return trainingText
}
