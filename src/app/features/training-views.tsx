import type { ReactNode } from 'react'
import { httpClient } from '../../api/http-client-instance'
import { TRAINING_ROUTES } from '../../training/training-config'
import { TrainingClientContext } from '../../training/training-context'
import { TrainingPage } from '../../training/training-page'
import { TrainingStatusPage } from '../../training/training-status-page'
import { useCanEdit } from './use-can-edit'

const connection = { client: httpClient }

export function TrainingProvider({ children }: { children: ReactNode }) {
  return <TrainingClientContext.Provider value={connection}>{children}</TrainingClientContext.Provider>
}

// 변경 버튼은 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function TrainingRoute() {
  return <TrainingPage canEdit={useCanEdit(TRAINING_ROUTES.courses)} />
}

export function TrainingStatusRoute() {
  return <TrainingStatusPage />
}
