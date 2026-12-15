/** 비교할 때 무시하는 회사 형태 표기 */
const COMPANY_FORMS = /\(주\)|\(유\)|\(합\)|㈜|주식회사|유한회사|유한책임회사|합자회사|합명회사/g

/** 회사 형태 표기를 뺀 이름. 앞뒤 공백을 지우고 안의 공백은 한 칸으로 줄인다 */
export function stripCompanyForm(name: string): string {
  return name.normalize('NFKC').replace(COMPANY_FORMS, ' ').replace(/\s+/g, ' ').trim()
}

/**
 * 서버에 후보를 물을 검색어. 서버의 검색은 글자 그대로 포함 여부를 보므로 공백이나 표기 차이로 놓치지 않도록
 * 회사 형태를 뺀 이름의 첫 단어만 쓴다(두 글자 미만이면 이름 전체). 같은 이름인지는 화면이 정규화해 다시 비교한다.
 */
export function searchKeywordOf(name: string): string {
  const stripped = stripCompanyForm(name)
  const first = stripped.split(/[\s.,·\-_()[\]]+/).find((word) => word !== '') ?? ''
  return Array.from(first).length >= 2 ? first : stripped
}

/** 같은 거래처인지 비교하는 이름: 회사 형태 표기, 공백, 대소문자, 구두점을 무시한다 */
export function normalizePartnerName(name: string): string {
  return stripCompanyForm(name)
    .toLowerCase()
    .replace(/[\s.,·\-_()[\]]/g, '')
}

interface NamedPartner {
  id: string
  name?: unknown
}

/** 후보 중 입력한 이름과 같은 이름(정규화 기준)인 거래처. 고치는 중인 거래처(`selfId`)는 뺀다. 이름이 비어 있으면 없다 */
export function findSimilarPartners<T extends NamedPartner>(candidates: readonly T[], name: string, selfId?: string): T[] {
  const target = normalizePartnerName(name)
  if (target === '') return []
  return candidates.filter(
    (candidate) => candidate.id !== selfId && typeof candidate.name === 'string' && normalizePartnerName(candidate.name) === target,
  )
}
