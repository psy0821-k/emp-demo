import type { CertificateText, CertificateTextKey } from './certificate-text-keys'

const MESSAGES: Record<CertificateTextKey, string> = {
  pageTitle: "증명서 발급",
  type: "종류",
  employment: "재직증명서",
  career: "경력증명서",
  name: "이름",
  chooseEmployee: "직원 선택",
  purpose: "용도",
  issue: "발급",
  number: "발급 번호",
  issuedAt: "발급일",
  department: "부서",
  position: "직급",
  period: "재직 기간",
  present: "현재",
  confirmEmployment: "위 사람은 당사에 재직 중임을 증명합니다.",
  confirmCareer: "위 사람은 당사에서 위 기간 동안 근무하였음을 증명합니다.",
  print: "인쇄(PDF 저장)",
  errRequired: "직원을 고르고 용도를 입력해 주세요.",
  issueFailed: "발급하지 못했습니다. 다시 시도해 주세요.",
  loading: "불러오는 중입니다.",
  loadFailed: "불러오지 못했습니다.",
  empty: "발급한 증명서가 없습니다.",
}

export const certificateText: CertificateText = (key) => MESSAGES[key]

/** 증명서 화면 문구 */
export function useCertificateText(): CertificateText {
  return certificateText
}
