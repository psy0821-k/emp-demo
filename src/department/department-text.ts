import type { DepartmentText, DepartmentTextKey } from './department-text-keys'

const MESSAGES: Record<DepartmentTextKey, string> = {
  manageTitle: '부서 관리',
  treeLabel: '부서 트리',
  add: '부서 추가',
  addChild: '하위 부서 추가',
  edit: '수정',
  selectHint: '부서를 선택하면 자세한 내용이 보입니다.',
  leaderLabel: '부서장',
  memberCountLabel: '소속 인원',
  noLeader: '지정 안 함',
  inactiveMark: '폐지',
  newTitle: '부서 추가',
  editTitle: '부서 수정',
  nameField: '부서 이름',
  parentField: '상위 부서',
  topLevel: '(최상위)',
  save: '저장',
  saving: '저장 중',
  cancel: '취소',
  loading: '불러오는 중입니다.',
  loadFailed: '부서를 불러오지 못했습니다.',
  retry: '다시 시도',
  empty: '등록된 부서가 없습니다.',
  requestFailed: '요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요.',
  nameRequired: '부서 이름을 입력해 주세요.',
  nameTooLong: '부서 이름은 30자 이하로 입력해 주세요.',
  saved: '저장했습니다.',
  deactivate: '폐지',
  activate: '다시 사용',
  confirmDeactivate: '이 부서를 폐지할까요? 소속 직원이 있으면 폐지할 수 없습니다.',
  confirmDeactivateButton: '폐지합니다',
  changeFailed: '변경하지 못했습니다. 최신 부서 목록을 다시 불러왔습니다.',
  orgChartTitle: '조직도',
  membersTitle: '소속 직원',
  membersEmpty: '소속 직원이 없습니다.',
  membersLoadFailed: '소속 직원을 불러오지 못했습니다.',
  positionTitle: '직급·직책 관리',
  rankLabel: '직급',
  dutyLabel: '직책',
  positionAdd: '추가',
  positionName: '이름',
  moveUp: '위로',
  moveDown: '아래로',
  positionEmpty: '등록된 항목이 없습니다.',
  positionChangeFailed: '변경하지 못했습니다. 최신 목록을 다시 불러왔습니다.',
}

export const departmentText: DepartmentText = (key) => MESSAGES[key]

/** 부서 화면 문구 */
export function useDepartmentText(): DepartmentText {
  return departmentText
}
