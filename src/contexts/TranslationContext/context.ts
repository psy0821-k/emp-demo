import { createContext, useContext } from 'react'
import type { TranslationConnection } from './types'

/** 번역 관리 화면이 쓰는 API 클라이언트 */
export const TranslationClientContext = createContext<TranslationConnection | null>(null)

export function useTranslationConnection(): TranslationConnection {
  const connection = useContext(TranslationClientContext)
  if (connection === null) throw new Error('번역 관리 화면은 TranslationClientContext.Provider 안에서 써야 합니다.')
  return connection
}
