import menuEn from '../locales/en/menu.json'
import { findGlossary } from './glossary'
import { getLanguage } from './language'

const MENU_EN: Readonly<Record<string, string>> = menuEn

/**
 * 한국어 문구가 곧 키인 라벨을 현재 언어로 바꾼다. 메뉴, 영역 이름은 번역 파일(menu.json)에서,
 * 서버에 등록한 이름(부서, 직급 등)은 번역 관리 화면에서 입력한 값에서 찾는다. 번역이 없으면 그대로 둔다
 */
export function translateLabel(label: string): string {
  return getLanguage() === 'en' ? (MENU_EN[label] ?? findGlossary(label) ?? label) : label
}

/**
 * 서버에 등록한 이름(역할 등)을 현재 언어로 바꾼다. 메뉴 문구와 같은 글자("직원" 등)여도
 * 번역 관리 화면에서 입력한 값을 먼저 쓰고, 없을 때만 메뉴 번역을 쓴다
 */
export function translateRegistered(label: string): string {
  return getLanguage() === 'en' ? (findGlossary(label) ?? MENU_EN[label] ?? label) : label
}
