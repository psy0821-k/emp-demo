import type { DocumentText, DocumentTextKey } from './document-text-keys'

const MESSAGES: Record<DocumentTextKey, string> = {
  pageTitle: "문서함",
  search: "제목, 분류 검색",
  title: "제목",
  category: "분류",
  file: "파일",
  version: "버전",
  updatedAt: "바뀐 날",
  download: "내려받기",
  saveInfo: "정보 저장",
  note: "바뀐 내용",
  uploadVersion: "새 버전 올리기",
  addTitle: "새 문서 올리기",
  upload: "올리기",
  errTooLarge: "파일은 1MB까지 올릴 수 있습니다.",
  errRead: "파일을 읽지 못했습니다.",
  loading: "불러오는 중입니다.",
  loadFailed: "불러오지 못했습니다.",
  actionFailed: "처리하지 못했습니다. 파일 형식과 크기를 확인해 주세요.",
  empty: "문서가 없습니다.",
}

export const documentText: DocumentText = (key) => MESSAGES[key]

/** 문서함 화면 문구 */
export function useDocumentText(): DocumentText {
  return documentText
}
