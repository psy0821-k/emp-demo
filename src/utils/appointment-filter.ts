import { translateLabel } from '../i18n/translate-label'

/** 발령 검색에 쓰는 줄. 목록 응답의 한 줄과 같은 모양이다 */
export interface SearchableAppointment {
  employeeName: string
  reason: string
  status: 'scheduled' | 'applied'
  before: { departmentName: string; position: string }
  after: { departmentName: string; position: string }
}

export type AppointmentStatusFilter = 'all' | SearchableAppointment['status']

/** 검색어와 같은 글자인지 보는 대상: 직원 이름, 발령 전후의 부서와 직급, 사유. 영어 화면에서는 번역된 이름으로도 찾는다 */
function searchTargets(item: SearchableAppointment): string[] {
  const placements = [item.before, item.after].flatMap((placement) => [placement.departmentName, placement.position])
  return [item.employeeName, item.reason, ...placements, ...placements.map(translateLabel)]
}

/** 검색어(공백 무시, 대소문자 무시)와 상태로 발령 목록을 거른다. 검색어가 비면 상태만 본다 */
export function filterAppointments<T extends SearchableAppointment>(
  items: readonly T[],
  keyword: string,
  status: AppointmentStatusFilter,
): T[] {
  const word = keyword.trim().toLowerCase()
  return items.filter((item) => {
    if (status !== 'all' && item.status !== status) return false
    return word === '' || searchTargets(item).some((target) => target.toLowerCase().includes(word))
  })
}
