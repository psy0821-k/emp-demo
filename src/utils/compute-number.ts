export type ComputeOp = 'add' | 'sub'

/** 두 숫자 입력(문자열)로 계산한다. 하나라도 비었거나 숫자가 아니면 빈 문자열이다 */
export function computeNumber(op: ComputeOp, left: string, right: string): string {
  if (left.trim() === '' || right.trim() === '') return ''
  const a = Number(left)
  const b = Number(right)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return ''
  const result = op === 'add' ? a + b : a - b
  // 0.1 + 0.2 같은 부동소수점 꼬리를 정리한다
  return String(Number(result.toFixed(10)))
}

/** form 안의 입력칸 값을 문자열로 읽는다. 없으면 빈 문자열이다 */
export function readInputText(form: HTMLFormElement, name: string): string {
  const control = form.elements.namedItem(name)
  return control instanceof HTMLInputElement ? control.value : ''
}

/** form 안의 입력칸 값을 바꾼다 */
export function writeInputText(form: HTMLFormElement, name: string, value: string): void {
  const control = form.elements.namedItem(name)
  if (control instanceof HTMLInputElement) control.value = value
}
