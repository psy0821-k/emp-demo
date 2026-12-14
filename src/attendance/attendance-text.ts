import type { AttendanceText, AttendanceTextKey } from './attendance-text-keys'

const MESSAGES: Record<AttendanceTextKey, string> = {
  myTitle: '내 근태',
  scheduleTitle: '근무표',
  teamTitle: '근태 현황',
  settingsTitle: '근태 설정',
  clockIn: '출근',
  clockOut: '퇴근',
  shiftDay: '주간',
  shiftEvening: '오후',
  shiftNight: '야간',
  shiftOff: '휴무',
  date: '날짜',
  shift: '근무',
  clockInTime: '출근 시각',
  clockOutTime: '퇴근 시각',
  worked: '근무 시간',
  overtime: '초과 근무',
  remark: '비고',
  late: '지각',
  early: '조퇴',
  remainingLeave: '남은 연차',
  usedLeave: '사용 연차',
  month: '조회 월',
  prevWeek: '이전 주',
  nextWeek: '다음 주',
  employee: '직원',
  workDays: '출근일',
  lateCount: '지각 횟수',
  earlyCount: '조퇴 횟수',
  correct: '기록 정정',
  correctionReason: '정정 사유',
  errCorrection: '출근 시각, 퇴근 시각, 정정 사유를 모두 입력해 주세요.',
  judgeLate: '지각과 조퇴를 판단합니다',
  annualDays: '1년 연차 일수',
  shiftStart: '시작',
  shiftEnd: '종료',
  save: '저장',
  close: '닫기',
  saved: '저장했습니다.',
  loading: '불러오는 중입니다.',
  loadFailed: '불러오지 못했습니다.',
  actionFailed: '처리하지 못했습니다. 다시 시도해 주세요.',
  empty: '기록이 없습니다.',
}

export const attendanceText: AttendanceText = (key) => MESSAGES[key]

/** 근태 화면 문구 */
export function useAttendanceText(): AttendanceText {
  return attendanceText
}
