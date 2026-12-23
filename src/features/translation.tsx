import { TRANSLATION_ROUTE } from '../configs/translation-config'
import type { AppFeature } from './feature-types'
import { TranslationProvider } from '../contexts/TranslationContext/provider'
import { lazyPage } from './lazy-page'

const TranslationManagePage = lazyPage(() => import('../pages/TranslationManage'), 'TranslationManagePage')
/** 번역 관리 화면. 권한 모듈과 함께면 이 주소를 권한 페이지로 등록해야 열린다 */
export const translationFeature: AppFeature = {
  name: '번역 관리',
  Provider: TranslationProvider,
  routes: [{ path: TRANSLATION_ROUTE, element: <TranslationManagePage /> }],
  menu: [{ path: TRANSLATION_ROUTE, label: '번역 관리' }],
}
