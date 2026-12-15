import { useRef, useState } from 'react'
import { getServerError, splitServerError } from '../utils/server-error'

/** 두 폼 방식이 함께 쓰는 제출 상태: 중복 제출 방지, 폼 상단 문구, 서버 오류 분리 */
export function useSubmitState(fieldNames: string[]) {
  const [formMessage, setFormMessage] = useState<string>()
  const isRunning = useRef(false)

  // Enter 연타처럼 검증이 끝나기 전에 다시 들어오는 제출을 막는다
  const runOnce = async (task: () => Promise<void>) => {
    if (isRunning.current) return
    isRunning.current = true
    try {
      setFormMessage(undefined)
      await task()
    } finally {
      isRunning.current = false
    }
  }

  /** 폼 상단 문구를 보여 주고 입력칸에 붙일 오류를 폼의 순서로 돌려준다 */
  const takeServerError = (error: unknown) => {
    const result = splitServerError(getServerError(error), fieldNames)
    setFormMessage(result.formMessage)
    return result.fieldErrors
  }

  return { formMessage, setFormMessage, runOnce, takeServerError }
}
