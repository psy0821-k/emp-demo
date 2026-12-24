import { fail } from './md-types'
import type { MdCategory, MdResult, MdState, MdUnit } from './md-types'
import { isRecord, text as trimmed } from './mock-values'
import { lengthOf } from '../../utils/text-rules'

const CATEGORY_NAME_MAX = 30
const UNIT_NAME_MAX = 10

/** 서버가 주는 분류 한 줄. 사용 중인 품목 수(`itemCount`)를 더한다 */
export const toCategoryResponse = (state: MdState, category: MdCategory) => ({
  ...category,
  itemCount: state.items.filter((item) => item.categoryId === category.id).length,
})

export const listCategories = (state: MdState) => state.categories.map((category) => toCategoryResponse(state, category))

const readName = (body: unknown, max: number): string | { error: string } => {
  const name = isRecord(body) ? trimmed(body['name']) : ''
  if (name === '') return { error: '이름을 입력해 주세요.' }
  return lengthOf(name) > max ? { error: `이름은 ${max}자 이하로 입력해 주세요.` } : name
}

const nameFailure = (error: string) => fail(400, '입력을 확인해 주세요.', { name: error })

const sameParentNames = (state: MdState, parentId: string | null, exceptId?: string) =>
  state.categories.filter((row) => row.parentId === parentId && row.id !== exceptId).map((row) => row.name)

/** 분류 등록. 부모는 있고 사용 중이어야 하며 같은 부모 안에서 이름이 겹치면 409다 */
export function addCategory(state: MdState, body: unknown): MdResult<ReturnType<typeof toCategoryResponse>> {
  const name = readName(body, CATEGORY_NAME_MAX)
  if (typeof name !== 'string') return nameFailure(name.error)
  const rawParent = isRecord(body) ? body['parentId'] : null
  const parentId = typeof rawParent === 'string' ? rawParent : null
  if (rawParent !== null && rawParent !== undefined && typeof rawParent !== 'string') return fail(400, '상위 분류를 확인해 주세요.')
  if (parentId !== null) {
    const parent = state.categories.find((row) => row.id === parentId)
    if (parent === undefined) return fail(404, '상위 분류를 찾을 수 없습니다.')
    if (!parent.active) return fail(409, '폐지한 분류 아래에는 만들 수 없습니다.')
  }
  if (sameParentNames(state, parentId).includes(name))
    return fail(409, '같은 위치에 같은 이름의 분류가 있습니다.', { name: '이미 있는 이름입니다.' })
  const category: MdCategory = { id: `c-${state.nextCategory}`, parentId, name, active: true }
  const next = { ...state, nextCategory: state.nextCategory + 1, categories: [...state.categories, category] }
  return { ok: true, state: next, value: toCategoryResponse(next, category) }
}

export function renameCategory(state: MdState, id: string, body: unknown): MdResult<ReturnType<typeof toCategoryResponse>> {
  const current = state.categories.find((row) => row.id === id)
  if (current === undefined) return fail(404, '분류를 찾을 수 없습니다.')
  if (!current.active) return fail(409, '폐지한 분류는 수정할 수 없습니다.')
  const name = readName(body, CATEGORY_NAME_MAX)
  if (typeof name !== 'string') return nameFailure(name.error)
  if (sameParentNames(state, current.parentId, id).includes(name))
    return fail(409, '같은 위치에 같은 이름의 분류가 있습니다.', { name: '이미 있는 이름입니다.' })
  const category = { ...current, name }
  const next = { ...state, categories: state.categories.map((row) => (row.id === id ? category : row)) }
  return { ok: true, state: next, value: toCategoryResponse(next, category) }
}

/** `rootId` 아래(자기 자신 포함) 모든 분류 id */
function subtreeIds(categories: readonly MdCategory[], rootId: string): Set<string> {
  const ids = new Set([rootId])
  for (let grew = true; grew;) {
    grew = false
    for (const category of categories) {
      if (category.parentId !== null && ids.has(category.parentId) && !ids.has(category.id)) {
        ids.add(category.id)
        grew = true
      }
    }
  }
  return ids
}

/**
 * 끌어서 옮기기. `index`는 옮기는 분류를 뺀 새 부모의 자식 중 위치다.
 * 자기 자신이나 자손 아래로 옮기면(순환) 409, 폐지한 분류가 부모이거나 옮기는 분류가 폐지됐으면 409다.
 */
export function moveCategory(state: MdState, id: string, body: unknown): MdResult<undefined> {
  const current = state.categories.find((row) => row.id === id)
  if (current === undefined) return fail(404, '분류를 찾을 수 없습니다.')
  if (!isRecord(body)) return fail(400, '요청 본문을 읽을 수 없습니다.')
  const rawParent = body['parentId']
  const index = body['index']
  if ((rawParent !== null && typeof rawParent !== 'string') || typeof index !== 'number' || !Number.isInteger(index) || index < 0)
    return fail(400, '이동할 위치를 확인해 주세요.')
  if (!current.active) return fail(409, '폐지한 분류는 옮길 수 없습니다.')
  if (rawParent !== null) {
    const parent = state.categories.find((row) => row.id === rawParent)
    if (parent === undefined) return fail(404, '상위 분류를 찾을 수 없습니다.')
    if (!parent.active) return fail(409, '폐지한 분류 아래로는 옮길 수 없습니다.')
    if (subtreeIds(state.categories, id).has(rawParent)) return fail(409, '자기 자신이나 하위 분류 아래로는 옮길 수 없습니다.')
  }
  const rest = state.categories.filter((row) => row.id !== id)
  const siblings = rest.filter((row) => row.parentId === rawParent)
  const moved: MdCategory = { ...current, parentId: rawParent }
  const before = siblings[index]
  const position = before === undefined ? rest.length : rest.findIndex((row) => row.id === before.id)
  const categories = [...rest.slice(0, position), moved, ...rest.slice(position)]
  return { ok: true, state: { ...state, categories }, value: undefined }
}

/** 폐지하거나 다시 사용한다. 사용 중인 품목이 있는 분류는 폐지할 수 없다(409) */
export function setCategoryActive(state: MdState, id: string, body: unknown): MdResult<ReturnType<typeof toCategoryResponse>> {
  const current = state.categories.find((row) => row.id === id)
  if (current === undefined) return fail(404, '분류를 찾을 수 없습니다.')
  const active = isRecord(body) ? body['active'] : undefined
  if (typeof active !== 'boolean') return fail(400, 'active 값을 확인해 주세요.')
  if (!active && state.items.some((item) => item.categoryId === id && item.active))
    return fail(409, '사용 중인 품목이 있어 폐지할 수 없습니다.')
  const category = { ...current, active }
  const next = { ...state, categories: state.categories.map((row) => (row.id === id ? category : row)) }
  return { ok: true, state: next, value: toCategoryResponse(next, category) }
}

export const listUnits = (state: MdState): MdUnit[] => state.units

export function addUnit(state: MdState, body: unknown): MdResult<MdUnit> {
  const name = readName(body, UNIT_NAME_MAX)
  if (typeof name !== 'string') return nameFailure(name.error)
  if (state.units.some((unit) => unit.name === name)) return fail(409, '이미 있는 단위입니다.', { name: '이미 있는 이름입니다.' })
  const unit: MdUnit = { id: `u-${state.nextUnit}`, name, active: true }
  return { ok: true, state: { ...state, nextUnit: state.nextUnit + 1, units: [...state.units, unit] }, value: unit }
}

/** 폐지하거나 다시 사용한다. 사용 중인 품목이 있는 단위는 폐지할 수 없다(409) */
export function setUnitActive(state: MdState, id: string, body: unknown): MdResult<MdUnit> {
  const current = state.units.find((row) => row.id === id)
  if (current === undefined) return fail(404, '단위를 찾을 수 없습니다.')
  const active = isRecord(body) ? body['active'] : undefined
  if (typeof active !== 'boolean') return fail(400, 'active 값을 확인해 주세요.')
  if (!active && state.items.some((item) => item.unitId === id && item.active))
    return fail(409, '사용 중인 품목이 있어 폐지할 수 없습니다.')
  const unit = { ...current, active }
  return { ok: true, state: { ...state, units: state.units.map((row) => (row.id === id ? unit : row)) }, value: unit }
}
