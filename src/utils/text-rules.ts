/** 입력 검증에서 화면과 목 서버가 같이 쓰는 규칙 */

/** 글자 수. 이모지처럼 두 칸짜리 문자도 한 글자로 센다 */
export const lengthOf = (text: string): number => Array.from(text).length

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
