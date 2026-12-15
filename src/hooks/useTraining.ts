import { useMemo } from 'react'
import { createTrainingApi } from '../training/training-api'
import { useTrainingConnection } from '../training/training-context'
import { useTrainingText } from '../training/training-text'
import { useMessageAction } from './useMessageAction'

export const TRAINING_KEY = ['training'] as const

/** 교육 API. 연결이 바뀔 때만 다시 만든다 */
export function useTrainingApi() {
  const { client } = useTrainingConnection()
  return useMemo(() => createTrainingApi(client), [client])
}

/** 교육을(를) 바꾸는 요청의 공통 처리: 결과 안내와 다시 받기 */
export function useTrainingAction() {
  const text = useTrainingText()
  return useMessageAction({ saved: text('saved'), failed: text('actionFailed') })
}
