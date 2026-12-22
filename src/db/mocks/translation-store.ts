import type { TranslationEntry } from '../../types/translation-types'

const STORAGE_KEY = 'emp-mock-translations-v2'

/** 예시 데이터의 이름에 맞춘 시작 번역. 실제 서버에서는 관리자가 화면에서 입력한다 */
const SEED_ROWS: Array<[TranslationEntry['kind'], string, string]> = [
  ['department', '경영지원본부', 'Management Support Division'],
  ['department', '인사팀', 'HR Team'],
  ['department', '재무팀', 'Finance Team'],
  ['department', '개발본부', 'Development Division'],
  ['department', '플랫폼팀', 'Platform Team'],
  ['department', '서비스팀', 'Service Team'],
  ['department', '영업본부', 'Sales Division'],
  ['department', '국내영업팀', 'Domestic Sales Team'],
  ['department', '마케팅팀', 'Marketing Team'],
  ['position', '사원', 'Staff'],
  ['position', '대리', 'Assistant Manager'],
  ['position', '과장', 'Manager'],
  ['position', '차장', 'Deputy General Manager'],
  ['position', '부장', 'General Manager'],
  ['position', '팀장', 'Team Lead'],
  ['position', '본부장', 'Division Head'],
  ['itemCategory', '전자부품', 'Electronic components'],
  ['itemCategory', '반도체', 'Semiconductors'],
  ['itemCategory', '메모리', 'Memory'],
  ['itemCategory', '프로세서', 'Processors'],
  ['itemCategory', '수동소자', 'Passive components'],
  ['itemCategory', '원자재', 'Raw materials'],
  ['itemCategory', '금속', 'Metal'],
  ['itemCategory', '플라스틱', 'Plastic'],
  ['itemCategory', '포장재', 'Packaging'],
  ['itemCategory', '완충재', 'Cushioning'],
  ['itemCategory', '소모품', 'Consumables'],
  ['itemCategory', '사무용품', 'Office supplies'],
  ['unit', '개', 'ea'],
  ['unit', '박스', 'box'],
  ['unit', '롤', 'roll'],
  ['unit', '세트', 'set'],
  ['unit', '팩', 'pack'],
  ['warehouse', '본사 창고', 'Main warehouse'],
  ['warehouse', '지점 창고', 'Branch warehouse'],
  ['role', '관리자', 'Administrator'],
  ['role', '팀장', 'Team Lead'],
  ['role', '직원', 'Staff'],
]

const seed = (): TranslationEntry[] => SEED_ROWS.map(([kind, ko, en], index) => ({ id: `tr-${index + 1}`, kind, ko, en }))

export function loadTranslations(): TranslationEntry[] {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null')
    if (Array.isArray(raw)) return raw as TranslationEntry[]
  } catch {
    // 읽지 못하면 시작 번역을 쓴다
  }
  return seed()
}

export function saveTranslations(entries: TranslationEntry[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    // 저장하지 못해도 이번 요청은 처리한다
  }
}
