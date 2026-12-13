/** 에러 바운더리를 자동으로 다시 그릴 기준 값(resetKeys)이 바뀌었는지. 길이가 다르거나 값이 하나라도 다르면 바뀐 것이다 */
export function haveResetKeysChanged(previous: readonly unknown[] | undefined, next: readonly unknown[] | undefined): boolean {
  const before = previous ?? []
  const after = next ?? []
  return before.length !== after.length || before.some((value, index) => !Object.is(value, after[index]))
}
