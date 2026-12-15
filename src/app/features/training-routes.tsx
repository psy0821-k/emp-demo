import { TRAINING_ROUTES } from '../../configs/training-config'
import { TrainingPage } from '../../pages/Training'
import { TrainingStatusPage } from '../../pages/TrainingStatus'
import { useCanEdit } from '../../hooks/useCanEdit'

// 변경 버튼은 수정 권한이 있을 때만 보인다(서버가 최종으로 검증한다)
export function TrainingRoute() {
  return <TrainingPage canEdit={useCanEdit(TRAINING_ROUTES.courses)} />
}

export function TrainingStatusRoute() {
  return <TrainingStatusPage />
}
