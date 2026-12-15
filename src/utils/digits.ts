/** 0-9가 아닌 글자(서식 문자, 전각 숫자, 이모지 포함)를 지우고 길이를 제한한다 */
export function digitsOnly(raw: string, maxLength: number): string {
  return raw.replace(/[^0-9]/g, '').slice(0, maxLength)
}
