import type { AppMenuItem, AppRoute } from '../app-feature'
import { UNITS_ROUTE, UnitRoute } from './item-unit-route'

/** 단위 관리 화면(`item-unit` 옵션을 골랐을 때) */
export const unitRoutes: AppRoute[] = [{ path: UNITS_ROUTE, element: <UnitRoute /> }]
export const unitMenu: AppMenuItem[] = [{ path: UNITS_ROUTE, label: '단위' }]
