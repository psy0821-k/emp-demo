import type { MaintenanceText, MaintenanceTextKey } from './maintenance-text-keys'

const MESSAGES: Record<MaintenanceTextKey, string> = {
  repairTitle: "고장 접수",
  checkTitle: "정기 점검",
  asset: "장비",
  symptom: "증상",
  report: "고장 접수",
  choose: "선택",
  reportedAt: "접수일",
  reporter: "접수자",
  worker: "작업자",
  dueDate: "완료 예정일",
  instruction: "지시 내용",
  assign: "작업 지시",
  result: "처리 결과",
  complete: "완료 처리",
  handle: "처리",
  status: "상태",
  reported: "접수",
  assigned: "작업 중",
  done: "완료",
  checkName: "점검 이름",
  interval: "주기(개월)",
  firstDate: "첫 점검일",
  nextDate: "다음 점검일",
  lastCheck: "지난 점검",
  addCheck: "점검 등록",
  checkNote: "점검 메모",
  checkDone: "점검 완료",
  overdue: "지연",
  remove: "삭제",
  noAssets: "등록된 장비가 없습니다. 장비·자산에서 먼저 등록해 주세요.",
  noRequests: "접수된 고장이 없습니다.",
  noChecks: "등록된 점검이 없습니다.",
  saved: "저장했습니다.",
  loading: "불러오는 중입니다.",
  loadFailed: "불러오지 못했습니다.",
  actionFailed: "처리하지 못했습니다. 입력한 내용을 확인해 주세요.",
}

export const maintenanceText: MaintenanceText = (key) => MESSAGES[key]

/** 유지보수 화면 문구 */
export function useMaintenanceText(): MaintenanceText {
  return maintenanceText
}
