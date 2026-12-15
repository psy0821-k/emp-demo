import { makeBusinessNumber, todayText } from './md-logic'
import { toIndustrySeed } from './md-seed-industry'
import { MD_STATE_VERSION } from './md-types'
import type { MdCategory, MdContact, MdHistory, MdItem, MdItemType, MdPartner, MdPrice, MdState, MdUnit } from './md-types'

const UNITS: MdUnit[] = ['개', '박스', 'kg', 'm', '롤', '세트', 'L', '팩'].map((name, index) => ({
  id: `u-${index + 1}`,
  name,
  active: true,
}))
const UNIT = (name: string): string => UNITS.find((unit) => unit.name === name)?.id ?? 'u-1'

/** 분류 트리. [id, 부모, 이름] 순서가 화면 순서다 */
const CATEGORY_ROWS: Array<[string, string | null, string]> = [
  ['c-1', null, '전자부품'],
  ['c-2', 'c-1', '반도체'],
  ['c-3', 'c-2', '메모리'],
  ['c-4', 'c-2', '프로세서'],
  ['c-5', 'c-1', '수동소자'],
  ['c-6', null, '원자재'],
  ['c-7', 'c-6', '금속'],
  ['c-8', 'c-6', '플라스틱'],
  ['c-9', null, '포장재'],
  ['c-10', 'c-9', '박스'],
  ['c-11', 'c-9', '완충재'],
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
  partner(1, '한빛전자', 'S', '123456789', {
    representative: '김하늘',
    businessType: '제조업',
    businessItem: '반도체 부품',
    phone: '02-555-0101',
    email: 'sales@hanbit.example',
    address: '서울특별시 금천구 가산로 1',
  }),
  partner(2, '대성유통', 'C', '214876543', {
    representative: '이대성',
    businessType: '도소매',
    businessItem: '전자제품',
    phone: '031-555-0102',
    address: '경기도 성남시 분당구 판교로 2',
  }),
  partner(3, '미래소재', 'S', '305112233', {
    representative: '박미래',
    businessType: '제조업',
    businessItem: '플라스틱 원료',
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
    businessItem: '금속 가공',
    phone: '053-555-0106',
    email: 'info@daon.example',
  }),
  partner(7, '세종정밀', 'S', '702468135', {
    representative: '윤세종',
    businessType: '제조업',
    businessItem: '정밀 기계',
    phone: '042-555-0107',
  }),
  partner(8, '로고스상사', 'C', '819283746', {
    representative: '임로고',
    businessType: '도소매',
    businessItem: '사무용품',
    phone: '02-555-0108',
  }),
  partner(9, '하늘부품', 'S', '926374851', {
    representative: '한하늘',
    businessType: '제조업',
    businessItem: '전자 부품',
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
    businessItem: '화학 제품',
    phone: '052-555-0111',
  }),
  partner(12, '든든철강', 'S', '359607284', {
    representative: '권든든',
    businessType: '제조업',
    businessItem: '철강',
    phone: '054-555-0112',
  }),
  partner(13, '누리전자부품', 'B', '460718395', {
    representative: '문누리',
    businessType: '도소매',
    businessItem: '전자 부품',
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
  ['메모리 모듈 8GB', 'c-3', 'goods', 'DDR5 8GB', '개', 38000, 45000, true],
  ['메모리 모듈 16GB', 'c-3', 'goods', 'DDR5 16GB', '개', 72000, 85000, true],
  ['메모리 모듈 32GB', 'c-3', 'goods', 'DDR5 32GB', '개', 139000, 162000, true],
  ['플래시 메모리 128GB', 'c-3', 'goods', 'NAND 128GB', '개', 21000, 26000, true],
  ['플래시 메모리 256GB', 'c-3', 'goods', 'NAND 256GB', '개', 39000, 47000, true],
  ['마이크로컨트롤러 A1', 'c-4', 'goods', '32bit 120MHz', '개', 3200, 4500, true],
  ['마이크로컨트롤러 A2', 'c-4', 'goods', '32bit 240MHz', '개', 5100, 7000, true],
  ['신호처리 칩 S10', 'c-4', 'goods', 'DSP 400MHz', '개', 9800, 13500, true],
  ['저항 1kΩ', 'c-5', 'material', '1/4W 5%', '팩', 1200, 1800, true],
  ['저항 10kΩ', 'c-5', 'material', '1/4W 5%', '팩', 1200, 1800, true],
  ['커패시터 100nF', 'c-5', 'material', '50V 세라믹', '팩', 1500, 2200, true],
  ['커패시터 10uF', 'c-5', 'material', '25V 전해', '팩', 1900, 2700, true],
  ['인덕터 10uH', 'c-5', 'material', '2A', '팩', 2400, 3300, true],
  ['알루미늄 판재 2T', 'c-7', 'material', '1000x2000x2mm', '개', 48000, 0, true],
  ['알루미늄 판재 5T', 'c-7', 'material', '1000x2000x5mm', '개', 112000, 0, true],
  ['스테인리스 봉 12파이', 'c-7', 'material', 'SUS304 12mm 1m', 'm', 6800, 0, true],
  ['구리선 1.5sq', 'c-7', 'material', '1.5mm² 100m', '롤', 54000, 0, true],
  ['ABS 수지', 'c-8', 'material', '펠릿 25kg', 'kg', 2300, 0, true],
  ['PC 수지', 'c-8', 'material', '펠릿 25kg', 'kg', 3100, 0, true],
  ['PET 필름 0.1T', 'c-8', 'material', '폭 1200mm', '롤', 38000, 0, true],
  ['제어 보드 CB-100', 'c-1', 'product', '4층 PCB 100x80', '개', 0, 38000, true],
  ['제어 보드 CB-200', 'c-1', 'product', '6층 PCB 120x90', '개', 0, 62000, true],
  ['센서 모듈 SM-01', 'c-1', 'product', '온습도 센서', '개', 0, 14500, true],
  ['센서 모듈 SM-02', 'c-1', 'product', '압력 센서', '개', 0, 21500, true],
  ['전원 어댑터 24V', 'c-1', 'product', '24V 2A', '개', 0, 18000, true],
  ['포장 박스 소', 'c-10', 'supply', '200x150x100', '박스', 4200, 0, true],
  ['포장 박스 중', 'c-10', 'supply', '300x250x150', '박스', 6500, 0, true],
  ['포장 박스 대', 'c-10', 'supply', '450x350x250', '박스', 9800, 0, true],
  ['에어캡 롤', 'c-11', 'supply', '폭 1m 50m', '롤', 12000, 0, true],
  ['완충 스펀지', 'c-11', 'supply', '두께 10mm', '세트', 8500, 0, true],
  ['A4 복사용지', 'c-13', 'supply', '80g 500매', '박스', 23000, 0, false],
  ['볼펜 흑색', 'c-13', 'supply', '0.7mm 12자루', '팩', 3600, 0, false],
  ['스테이플러 심', 'c-13', 'supply', '10호 1000개', '팩', 900, 0, false],
  ['라벨 용지', 'c-13', 'supply', '100x50 500장', '롤', 7200, 0, false],
  ['물류 대행 서비스', 'c-12', 'supply', '월 정액', '세트', 0, 0, false],
  ['제품 설치 서비스', 'c-12', 'supply', '방문 1회', '세트', 0, 90000, false],
  ['외부 검사 수수료', 'c-12', 'supply', '건당', '세트', 45000, 0, false],
  ['LED 모듈 5W', 'c-1', 'goods', '5W 백색', '개', 2800, 4000, true],
  ['릴레이 5V', 'c-5', 'material', '5V 10A', '개', 1100, 1700, true],
  ['방열판 소형', 'c-7', 'material', '40x40x15', '개', 1400, 2100, true],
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
  return todayText(new Date(year, month - 1, day + days))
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

/** 시연용 변경 이력: 거래처 한빛전자(p-1)와 품목 메모리 모듈(i-1)의 등록, 수정 기록 */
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
    prices: seedPrices(todayText()),
    history: HISTORY.map((row) => ({ ...row, changes: row.changes.map((change) => ({ ...change })) })),
  })
}
