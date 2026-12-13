import type { ExcelText, ExcelTextKey } from './excel-text-keys'

const MESSAGES: Record<ExcelTextKey, string> = {
  download: "엑셀 내려받기",
  busy: "처리 중...",
  nothing: "내려받을 자료가 없습니다.",
  truncated: "자료가 많아 앞의 5,000건만 담았습니다.",
  downloadFailed: "내려받지 못했습니다.",
  uploadTitle: "엑셀로 한 번에 등록",
  template: "양식 받기",
  file: "엑셀 파일",
  register: "등록하기",
  registered: "등록한 건수",
  stopped: "중간에 멈췄습니다.",
  failedRow: "실패한 행",
  tooLarge: "파일은 2MB까지 올릴 수 있습니다.",
  unreadable: "엑셀(.xlsx) 파일을 읽지 못했습니다.",
  missingColumns: "빠진 열이 있습니다:",
  noRows: "등록할 행이 없습니다.",
  tooMany: "한 번에 1,000행까지 등록할 수 있습니다.",
  fixRows: "아래 행을 고친 뒤 다시 올려 주세요.",
  row: "행",
  required: "입력해 주세요.",
  unknownName: "목록에 없거나 같은 이름이 여러 개입니다.",
}

export const excelText: ExcelText = (key) => MESSAGES[key]

/** 엑셀 화면 문구 */
export function useExcelText(): ExcelText {
  return excelText
}
