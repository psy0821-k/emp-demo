import { makeBusinessNumber } from './md-logic'
import { toIndustrySeed } from './md-seed-industry'
import { MD_STATE_VERSION } from './md-types'
import type { MdCategory, MdContact, MdHistory, MdItem, MdItemType, MdPartner, MdPrice, MdState, MdUnit } from './md-types'
import { todayKey } from '../../utils/date-key'

const UNITS: MdUnit[] = ['개', '박스', 'kg', 'm', '롤', '세트', 'L', '팩'].map((name, index) => ({
  id: `u-${index + 1}`,
  name,
  active: true,
}))
const UNIT = (name: string): string => UNITS.find((unit) => unit.name === name)?.id ?? 'u-1'

/** 분류 트리. [id, 부모, 이름] 순서가 화면 순서다 */
const CATEGORY_ROWS: Array<[string, string | null, string]> = [
  ['c-1', null, '의료용품'],
  ['c-2', 'c-1', '의약품'],
  ['c-3', 'c-2', '주사제'],
  ['c-4', 'c-2', '경구약'],
  ['c-5', 'c-1', '위생재료'],
  ['c-6', null, '진료재료'],
  ['c-7', 'c-6', '정형·처치재'],
  ['c-8', 'c-6', '검사·시술재'],
  ['c-9', null, '감염관리'],
  ['c-10', 'c-9', '폐기물 용기'],
  ['c-11', 'c-9', '멸균재'],
  ['c-12', null, '소모품'],
  ['c-13', 'c-12', '사무용품'],
]
const CATEGORIES: MdCategory[] = CATEGORY_ROWS.map(([id, parentId, name]) => ({ id, parentId, name, active: true }))

const partner = (index: number, name: string, kind: 'S' | 'C' | 'B', base: string | '', rest: Partial<MdPartner> = {}): MdPartner => ({
  id: `p-${index}`,
  partnerCode: `P-${String(index).padStart(4, '0')}`,
  active: true,
  name,
  isSupplier: kind !== 'C',
  isCustomer: kind !== 'S',
  businessNumber: base === '' ? '' : makeBusinessNumber(base),
  representative: '',
  businessType: '',
  businessItem: '',
  phone: '',
  email: '',
  address: '',
  memo: '',
  ...rest,
})

/** 가상의 거래처 예시. 실제 회사와 무관하다 */
const PARTNERS: MdPartner[] = [
  partner(1, '한빛제약', 'S', '123456789', {
    representative: '김하늘',
    businessType: '제조업',
    businessItem: '의약품',
    phone: '02-555-0101',
    email: 'sales@hanbit.example',
    address: '서울특별시 금천구 가산로 1',
  }),
  partner(2, '대성유통', 'C', '214876543', {
    representative: '이대성',
    businessType: '도소매',
    businessItem: '의료용품',
    phone: '031-555-0102',
    address: '경기도 성남시 분당구 판교로 2',
  }),
  partner(3, '미래소재', 'S', '305112233', {
    representative: '박미래',
    businessType: '제조업',
    businessItem: '위생재료',
    phone: '032-555-0103',
  }),
  partner(4, '푸른물류', 'B', '412345678', {
    representative: '최푸른',
    businessType: '운수업',
    businessItem: '화물 운송',
    phone: '051-555-0104',
  }),
  partner(5, '새봄식품', 'C', '508765432', {
    representative: '정새봄',
    businessType: '도소매',
    businessItem: '식품',
    phone: '02-555-0105',
  }),
  partner(6, '다온산업', 'B', '613579246', {
    representative: '강다온',
    businessType: '제조업',
    businessItem: '의료기기',
    phone: '053-555-0106',
    email: 'info@daon.example',
  }),
  partner(7, '세종정밀', 'S', '702468135', {
    representative: '윤세종',
    businessType: '제조업',
    businessItem: '검사 장비',
    phone: '042-555-0107',
  }),
  partner(8, '로고스상사', 'C', '819283746', {
    representative: '임로고',
    businessType: '도소매',
    businessItem: '사무용품',
    phone: '02-555-0108',
  }),
  partner(9, '하늘메디칼', 'S', '926374851', {
    representative: '한하늘',
    businessType: '제조업',
    businessItem: '의료 소모품',
    phone: '031-555-0109',
  }),
  partner(10, '청솔패키지', 'S', '137485962', {
    representative: '오청솔',
    businessType: '제조업',
    businessItem: '포장재',
    phone: '041-555-0110',
  }),
  partner(11, '바른화학', 'S', '248596173', {
    representative: '서바른',
    businessType: '제조업',
    businessItem: '소독제',
    phone: '052-555-0111',
  }),
  partner(12, '든든의료기', 'S', '359607284', {
    representative: '권든든',
    businessType: '제조업',
    businessItem: '의료용 가구',
    phone: '054-555-0112',
  }),
  partner(13, '누리메디', 'B', '460718395', {
    representative: '문누리',
    businessType: '도소매',
    businessItem: '의료 소모품',
    phone: '02-555-0113',
  }),
  partner(14, '오름상사', 'C', '', {
    representative: 'Alex Kim',
    businessType: '무역업',
    businessItem: '해외 판매',
    memo: '해외 거래처(사업자등록번호 없음)',
  }),
  partner(15, '해솔포장', 'S', '571829406', {
    representative: '고해솔',
    businessType: '제조업',
    businessItem: '포장재',
    phone: '061-555-0115',
    active: false,
    memo: '거래 종료',
  }),
]

const contact = (id: number, partnerId: string, name: string, department: string, position: string, isPrimary: boolean): MdContact => ({
  id: `ct-${id}`,
  partnerId,
  name,
  department,
  position,
  phone: `010-5555-${String(1000 + id)}`,
  email: '',
  isPrimary,
})

const CONTACTS: MdContact[] = [
  contact(1, 'p-1', '김민수', '영업팀', '과장', true),
  contact(2, 'p-1', '이서연', '구매팀', '대리', false),
  contact(3, 'p-2', '박지훈', '영업팀', '부장', true),
  contact(4, 'p-4', '최유진', '운영팀', '팀장', true),
  contact(5, 'p-4', '정우성', '영업팀', '사원', false),
  contact(6, 'p-6', '강도윤', '영업팀', '과장', true),
  contact(7, 'p-9', '윤하린', '영업팀', '대리', true),
  contact(8, 'p-13', '임수빈', '구매팀', '과장', true),
]

/** 품목 예시. [이름, 분류, 유형, 규격, 단위, 매입 단가, 판매 단가, 재고 관리] */
type ItemRow = [string, string, MdItemType, string, string, number, number, boolean]
const ITEM_ROWS: ItemRow[] = [
  ['항생제 주사 10바이알', 'c-3', 'goods', '1g', '개', 38000, 45000, true],
  ['인플루엔자 백신 10도즈', 'c-3', 'goods', '0.5mL 프리필드', '개', 72000, 85000, true],
  ['알부민 주사액', 'c-3', 'goods', '20% 100mL', '개', 139000, 162000, true],
  ['속효성 인슐린', 'c-3', 'goods', '100단위/mL 10mL', '개', 21000, 26000, true],
  ['진통제 주사 50앰플', 'c-3', 'goods', '30mg', '개', 39000, 47000, true],
  ['해열진통제 500mg', 'c-4', 'goods', '100정', '개', 3200, 4500, true],
  ['위장약 복합정', 'c-4', 'goods', '100정', '개', 5100, 7000, true],
  ['혈압약 5mg', 'c-4', 'goods', '100정', '개', 9800, 13500, true],
  ['알코올 솜', 'c-5', 'material', '100매', '팩', 1200, 1800, true],
  ['멸균 거즈', 'c-5', 'material', '5x5cm 50매', '팩', 1200, 1800, true],
  ['일회용 주사기 3mL', 'c-5', 'material', '10개입', '팩', 1500, 2200, true],
  ['일회용 주사기 10mL', 'c-5', 'material', '10개입', '팩', 1900, 2700, true],
  ['라텍스 장갑', 'c-5', 'material', '중형 50매', '팩', 2400, 3300, true],
  ['알루미늄 부목 소', 'c-7', 'material', '30cm', '개', 48000, 0, true],
  ['알루미늄 부목 대', 'c-7', 'material', '90cm', '개', 112000, 0, true],
  ['산소 튜브', 'c-7', 'material', '내경 5mm', 'm', 6800, 0, true],
  ['거즈 원단', 'c-7', 'material', '90cm x 100m', '롤', 54000, 0, true],
  ['석고 분말', 'c-8', 'material', '25kg 포대', 'kg', 2300, 0, true],
  ['초음파 겔', 'c-8', 'material', '5kg 용기', 'kg', 3100, 0, true],
  ['멸균 포장 필름', 'c-8', 'material', '폭 300mm', '롤', 38000, 0, true],
  ['수술 준비 세트 A', 'c-1', 'product', '소수술용', '개', 0, 38000, true],
  ['수술 준비 세트 B', 'c-1', 'product', '대수술용', '개', 0, 62000, true],
  ['드레싱 세트', 'c-1', 'product', '상처 소독용', '개', 0, 14500, true],
  ['도뇨 세트', 'c-1', 'product', '성인용', '개', 0, 21500, true],
  ['흡입 치료 세트', 'c-1', 'product', '마스크 포함', '개', 0, 18000, true],
  ['의료폐기물 용기 소', 'c-10', 'supply', '5L 20개', '박스', 4200, 0, true],
  ['의료폐기물 용기 중', 'c-10', 'supply', '10L 20개', '박스', 6500, 0, true],
  ['의료폐기물 용기 대', 'c-10', 'supply', '20L 20개', '박스', 9800, 0, true],
  ['멸균 포장 롤', 'c-11', 'supply', '폭 200mm 200m', '롤', 12000, 0, true],
  ['멸균 표시 테이프', 'c-11', 'supply', '19mm 10롤', '세트', 8500, 0, true],
  ['A4 복사용지', 'c-13', 'supply', '80g 500매', '박스', 23000, 0, false],
  ['볼펜 흑색', 'c-13', 'supply', '0.7mm 12자루', '팩', 3600, 0, false],
  ['스테이플러 심', 'c-13', 'supply', '10호 1000개', '팩', 900, 0, false],
  ['라벨 용지', 'c-13', 'supply', '100x50 500장', '롤', 7200, 0, false],
  ['의료폐기물 처리 서비스', 'c-12', 'supply', '월 정액', '세트', 0, 0, false],
  ['출장 검진 서비스', 'c-12', 'supply', '방문 1회', '세트', 0, 90000, false],
  ['외부 검사 수수료', 'c-12', 'supply', '건당', '세트', 45000, 0, false],
  ['전자 체온계', 'c-1', 'goods', '접촉식', '개', 2800, 4000, true],
  ['압박 붕대', 'c-5', 'material', '10cm', '개', 1100, 1700, true],
  ['손가락 부목', 'c-7', 'material', '소형', '개', 1400, 2100, true],
]
const ITEMS: MdItem[] = ITEM_ROWS.map(([name, categoryId, type, spec, unit, buyPrice, sellPrice, stockManaged], index) => ({
  id: `i-${index + 1}`,
  itemCode: `I-${String(index + 1).padStart(4, '0')}`,
  // 마지막 한 개는 폐지된 품목 예시
  active: index !== ITEM_ROWS.length - 1,
  name,
  categoryId,
  type,
  spec,
  unitId: UNIT(unit),
  buyPrice,
  sellPrice,
  stockManaged,
  memo: '',
  imageUrl: null,
}))

/** 기본으로 적용 중인 단가 6건. 적용 시작일은 모두 연초다 */
const PRICES: Omit<MdPrice, 'startDate'>[] = [
  { itemId: 'i-1', partnerId: 'p-1', kind: 'purchase', price: 36000 },
  { itemId: 'i-1', partnerId: 'p-9', kind: 'purchase', price: 37000 },
  { itemId: 'i-1', partnerId: 'p-2', kind: 'sales', price: 43000 },
  { itemId: 'i-1', partnerId: 'p-4', kind: 'sales', price: 46500 },
  { itemId: 'i-2', partnerId: 'p-1', kind: 'purchase', price: 70000 },
  { itemId: 'i-6', partnerId: 'p-13', kind: 'purchase', price: 3000 },
]

const SEED_PRICE_START = '2026-01-01'
const SCHEDULED_DAYS = 30

/** 오늘에서 며칠 뒤의 날짜 글자 */
function daysAfter(today: string, days: number): string {
  const [year = 0, month = 1, day = 1] = today.split('-').map(Number)
  return todayKey(new Date(year, month - 1, day + days))
}

/** 시연용 단가: 적용 중인 단가, 지난 단가 1건(i-1 한빛 매입), 30일 뒤 시작하는 예약 단가 1건(같은 거래처) */
function seedPrices(today: string): MdPrice[] {
  const current = PRICES.map((row) => ({ ...row, startDate: SEED_PRICE_START }))
  return [
    { itemId: 'i-1', partnerId: 'p-1', kind: 'purchase', price: 34500, startDate: '2025-07-01' },
    ...current,
    { itemId: 'i-1', partnerId: 'p-1', kind: 'purchase', price: 35000, startDate: daysAfter(today, SCHEDULED_DAYS) },
  ]
}

/** 시연용 변경 이력: 거래처 한빛제약(p-1)과 품목 항생제 주사(i-1)의 등록, 수정 기록 */
const HISTORY: MdHistory[] = [
  { id: 'h-1', targetType: 'partner', targetId: 'p-1', at: '2026-01-05T09:12:00+09:00', actor: 'ADMIN', action: 'create', changes: [] },
  {
    id: 'h-2',
    targetType: 'partner',
    targetId: 'p-1',
    at: '2026-03-18T14:40:00+09:00',
    actor: 'ADMIN',
    action: 'update',
    changes: [{ field: 'phone', before: '02-555-0100', after: '02-555-0199' }],
  },
  { id: 'h-3', targetType: 'item', targetId: 'i-1', at: '2026-01-05T09:30:00+09:00', actor: 'ADMIN', action: 'create', changes: [] },
  {
    id: 'h-4',
    targetType: 'item',
    targetId: 'i-1',
    at: '2026-06-12T11:05:00+09:00',
    actor: 'ADMIN',
    action: 'update',
    changes: [
      { field: 'buyPrice', before: 36000, after: 38000 },
      { field: 'sellPrice', before: 43000, after: 45000 },
    ],
  },
]

/** 처음 열었을 때 보이는 예시 데이터 */
export function createSeedMdState(): MdState {
  return toIndustrySeed({
    version: MD_STATE_VERSION,
    nextPartner: PARTNERS.length + 1,
    nextContact: CONTACTS.length + 1,
    nextItem: ITEMS.length + 1,
    nextCategory: CATEGORIES.length + 1,
    nextUnit: UNITS.length + 1,
    nextHistory: HISTORY.length + 1,
    partners: PARTNERS.map((row) => ({ ...row })),
    contacts: CONTACTS.map((row) => ({ ...row })),
    categories: CATEGORIES.map((row) => ({ ...row })),
    units: UNITS.map((row) => ({ ...row })),
    items: ITEMS.map((row) => ({ ...row })),
    prices: seedPrices(todayKey()),
    history: HISTORY.map((row) => ({ ...row, changes: row.changes.map((change) => ({ ...change })) })),
  })
}
