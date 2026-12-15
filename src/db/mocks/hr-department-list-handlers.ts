import { http, HttpResponse } from 'msw'
import { hrStore, hrUrl } from './hr-handler-utils'
import { listDepartments } from './hr-logic'

/** 부서 목록. 배열 순서가 화면의 순서다. 직원 화면의 소속 부서 선택지와 부서 필터도 이 응답을 쓴다 */
export const departmentListHandlers = [http.get(hrUrl('/departments'), () => HttpResponse.json(listDepartments(hrStore.load())))]
