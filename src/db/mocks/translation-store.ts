import type { TranslationEntry } from '../../types/translation-types'

const STORAGE_KEY = 'emp-mock-translations-v4'

/** 예시 데이터의 이름에 맞춘 시작 번역. 실제 서버에서는 관리자가 화면에서 입력한다 */
const SEED_ROWS: Array<[TranslationEntry['kind'], string, string]> = [
  ['department', '경영지원본부', 'Management Support Division'],
  ['department', '인사팀', 'HR Team'],
  ['department', '재무팀', 'Finance Team'],
  ['department', '간호부', 'Nursing Department'],
  ['department', '내과병동', 'Internal Medicine Ward'],
  ['department', '외과병동', 'Surgical Ward'],
  ['department', '진료지원부', 'Clinical Support Department'],
  ['department', '원무팀', 'Patient Administration Team'],
  ['department', '홍보팀', 'Public Relations Team'],
  ['position', '사원', 'Staff'],
  ['position', '대리', 'Assistant Manager'],
  ['position', '과장', 'Manager'],
  ['position', '차장', 'Deputy General Manager'],
  ['position', '부장', 'General Manager'],
  ['position', '팀장', 'Team Lead'],
  ['position', '본부장', 'Division Head'],
  ['itemCategory', '의료용품', 'Medical supplies'],
  ['itemCategory', '의약품', 'Pharmaceuticals'],
  ['itemCategory', '주사제', 'Injections'],
  ['itemCategory', '경구약', 'Oral medicines'],
  ['itemCategory', '위생재료', 'Hygiene materials'],
  ['itemCategory', '진료재료', 'Clinical materials'],
  ['itemCategory', '정형·처치재', 'Orthopedic and treatment materials'],
  ['itemCategory', '검사·시술재', 'Examination materials'],
  ['itemCategory', '감염관리', 'Infection control'],
  ['itemCategory', '멸균재', 'Sterilization materials'],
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
