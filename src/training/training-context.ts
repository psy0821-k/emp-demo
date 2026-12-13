import { createContext, useContext } from 'react'
import type { TrainingConnection } from './training-config'

/** 교육 화면이 쓰는 API 클라이언트 */
export const TrainingClientContext = createContext<TrainingConnection | null>(null)

export function useTrainingConnection(): TrainingConnection {
  const connection = useContext(TrainingClientContext)
  if (connection === null) throw new Error('교육 화면은 TrainingClientContext.Provider 안에서 써야 합니다.')
  return connection
}
