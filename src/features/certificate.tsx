import { CERTIFICATE_ROUTE } from '../configs/certificate-config'
import type { AppFeature } from './feature-types'
import { CertificateProvider } from '../contexts/CertificateContext/provider'
import { lazyPage } from './lazy-page'

const CertificatePage = lazyPage(() => import('../pages/Certificate'), 'CertificatePage')
/** 증명서 발급 화면. 권한 모듈과 함께면 이 주소를 권한 페이지로 등록해야 열린다 */
export const certificateFeature: AppFeature = {
  name: '증명서 발급',
  Provider: CertificateProvider,
  routes: [{ path: CERTIFICATE_ROUTE, element: <CertificatePage /> }],
  menu: [{ path: CERTIFICATE_ROUTE, label: '증명서 발급' }],
}
