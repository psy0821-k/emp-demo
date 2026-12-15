import { TRAINING_ROUTES } from '../../configs/training-config'
import type { AppFeature } from '../app-feature'
import { TrainingProvider } from '../../contexts/TrainingContext/provider'
import { TrainingRoute, TrainingStatusRoute } from './training-routes'
/** 교육 화면. 권한 모듈과 함께면 메뉴의 주소를 권한 페이지로 등록해야 열린다 */
export const trainingFeature: AppFeature = {
  name: '교육',
  Provider: TrainingProvider,
  routes: [
    { path: TRAINING_ROUTES.courses, element: <TrainingRoute /> },
    { path: TRAINING_ROUTES.status, element: <TrainingStatusRoute /> },
  ],
  menu: [
    { path: TRAINING_ROUTES.courses, label: '교육 과정' },
    { path: TRAINING_ROUTES.status, label: '교육 이수 현황' },
  ],
}
