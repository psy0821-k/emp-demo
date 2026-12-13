import { useId } from 'react'

/** 라벨, 입력칸, 오류 문구를 서로 연결하는 속성을 만든다 */
export function useFieldIds(error?: string) {
  const id = useId()
  const errorId = `${id}-error`
  return {
    errorId,
    controlProps: {
      id,
      'aria-invalid': error !== undefined,
      'aria-describedby': error === undefined ? undefined : errorId,
    },
  }
}
