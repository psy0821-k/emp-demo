import { SUPPLY_ROUTE } from '../../configs/supply-config'
import type { AppFeature } from '../app-feature'
import { SupplyProvider } from '../../contexts/SupplyContext/provider'
import { SupplyRoute } from './supply-routes'
/** 부서별 공급 화면. 권한 모듈과 함께면 이 주소를 권한 페이지로 등록해야 열린다 */
export const supplyFeature: AppFeature = {
  name: '부서별 공급',
  Provider: SupplyProvider,
  routes: [{ path: SUPPLY_ROUTE, element: <SupplyRoute /> }],
  menu: [{ path: SUPPLY_ROUTE, label: '부서별 공급' }],
}
