import { HR_STATE_VERSION } from './hr-types'
import type { HrCardRow, HrDepartment, HrEmployee, HrHistoryEvent, HrPosition, HrState } from './hr-types'

const SURNAMES = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임']
const GIVEN_NAMES = ['민준', '서연', '도윤', '지우', '하준', '서윤', '예준', '지민', '시우', '하은']
const EMPLOYEE_COUNT = 40
/** 퇴사 처리된 예시 직원의 순번(0부터) */
const LEFT_INDEXES = [5, 14, 23, 35]
/** 직급 분포(사원이 많고 부장이 적다). 값은 직급 목록의 순번이다 */
const RANK_PATTERN = [0, 0, 0, 1, 1, 1, 2, 2, 3, 4]

const pad = (value: number, length: number): string => String(value).padStart(length, '0')

const DEPARTMENTS: HrDepartment[] = [
  { id: 'd1', parentId: null, name: '경영지원본부', active: true },
  { id: 'd2', parentId: 'd1', name: '인사팀', active: true },
  { id: 'd3', parentId: 'd1', name: '재무팀', active: true },
  { id: 'd4', parentId: null, name: '개발본부', active: true },
  { id: 'd5', parentId: 'd4', name: '플랫폼팀', active: true },
  { id: 'd6', parentId: 'd4', name: '서비스팀', active: true },
  { id: 'd7', parentId: null, name: '영업본부', active: true },
  { id: 'd8', parentId: 'd7', name: '국내영업팀', active: true },
  { id: 'd9', parentId: 'd7', name: '마케팅팀', active: false },
]

const POSITIONS: HrPosition[] = [
  { id: 'p1', kind: 'rank', name: '사원', active: true },
  { id: 'p2', kind: 'rank', name: '대리', active: true },
  { id: 'p3', kind: 'rank', name: '과장', active: true },
  { id: 'p4', kind: 'rank', name: '차장', active: true },
  { id: 'p5', kind: 'rank', name: '부장', active: true },
  { id: 'p6', kind: 'duty', name: '팀장', active: true },
  { id: 'p7', kind: 'duty', name: '본부장', active: true },
]

/** 처음 쓰거나 저장값이 깨졌을 때의 예시 데이터. 같은 입력이면 항상 같다 */
export function createSeedHrState(): HrState {
  const activeDepartments = DEPARTMENTS.filter((department) => department.active)
  const ranks = POSITIONS.filter((position) => position.kind === 'rank')
  const employees: HrEmployee[] = []
  const history: HrHistoryEvent[] = []

  for (let index = 0; index < EMPLOYEE_COUNT; index += 1) {
    const number = index + 1
    const department = activeDepartments[index % activeDepartments.length]
    const rank = ranks[RANK_PATTERN[index % RANK_PATTERN.length] ?? 0]
    if (department === undefined || rank === undefined) continue
    const joinedAt = `${2018 + (index % 8)}-${pad(1 + ((index * 5) % 12), 2)}-${pad(1 + ((index * 7) % 28), 2)}`
    const isLeft = LEFT_INDEXES.includes(index)
    employees.push({
      id: `e${number}`,
      employeeNo: `${joinedAt.slice(0, 4)}-${pad(number, 4)}`,
      status: isLeft ? 'left' : 'active',
      name: `${SURNAMES[index % 10] ?? ''}${GIVEN_NAMES[(index + Math.floor(index / 10) * 3) % 10] ?? ''}`,
      departmentId: department.id,
      position: rank.name,
      positionId: rank.id,
      joinedAt,
      email: `employee${number}@example.com`,
      phone: `010-0000-${pad(number, 4)}`,
      leftAt: isLeft ? '2026-03-15' : null,
      leaveReason: isLeft ? '개인 사유' : null,
      photoUrl: null,
    })
    history.push({ id: `h${history.length + 1}`, employeeId: `e${number}`, type: 'join', date: joinedAt, reason: null })
    if (isLeft)
      history.push({ id: `h${history.length + 1}`, employeeId: `e${number}`, type: 'leave', date: '2026-03-15', reason: '개인 사유' })
  }

  const cards = createSeedCards()

  return {
    version: HR_STATE_VERSION,
    nextDepartment: DEPARTMENTS.length + 1,
    nextPosition: POSITIONS.length + 1,
    nextEmployee: EMPLOYEE_COUNT + 1,
    nextHistory: history.length + 1,
    nextCard: cards.length + 1,
    departments: DEPARTMENTS.map((department) => ({ ...department })),
    positions: POSITIONS.map((position) => ({ ...position })),
    employees,
    history,
    cards,
  }
}

/** 앞쪽 직원 몇 명의 인사 카드 예시. 화면에서 영역마다 표가 어떻게 보이는지 확인하는 용도다 */
function createSeedCards(): HrCardRow[] {
  const rows: Omit<HrCardRow, 'id'>[] = [
    {
      employeeId: 'e1',
      area: 'education',
      values: { school: '한국대학교', major: '경영학', degree: 'bachelor', enteredAt: '2010-03-02', graduatedAt: '2014-02-20' },
    },
    {
      employeeId: 'e1',
      area: 'education',
      values: { school: '서울대학원', major: '경영학', degree: 'master', enteredAt: '2014-03-03', graduatedAt: '2016-02-19' },
    },
    {
      employeeId: 'e1',
      area: 'career',
      values: { company: '(주)가나다', jobTitle: '사원', startedAt: '2016-03-02', endedAt: '2017-12-29', duty: '영업 지원' },
    },
    {
      employeeId: 'e1',
      area: 'license',
      values: { name: '정보처리기사', issuer: '한국산업인력공단', acquiredAt: '2015-08-21', expiresAt: '' },
    },
    { employeeId: 'e1', area: 'family', values: { name: '김부모', relation: '부', birthday: '1960-05-01', livesTogether: 'no' } },
    {
      employeeId: 'e2',
      area: 'education',
      values: { school: '부산대학교', major: '전자공학', degree: 'bachelor', enteredAt: '2011-03-02', graduatedAt: '2015-02-20' },
    },
    { employeeId: 'e2', area: 'family', values: { name: '이배우자', relation: '배우자', birthday: '1989-09-12', livesTogether: 'yes' } },
  ]
  return rows.map((row, index) => ({ ...row, id: `c${index + 1}` }))
}
