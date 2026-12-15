import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'
import { DEFAULT_CATEGORIES_PATH, DEFAULT_UNITS_PATH } from '../configs/item-config'
import { useItemConnection } from '../contexts/ItemContext'
import type { ItemField, ItemFieldOption } from '../types/item-field-types'
import { ITEMS_KEY } from '../configs/query-keys'

const categoryListSchema = z.array(z.object({ id: z.string(), parentId: z.string().nullish(), name: z.string(), active: z.boolean() }))
const unitListSchema = z.array(z.object({ id: z.string(), name: z.string(), active: z.boolean() }))

type CategorySummary = z.infer<typeof categoryListSchema>[number]
type UnitSummary = z.infer<typeof unitListSchema>[number]

/** 상위 분류 이름을 위에서부터 이은 이름("전자부품 > 반도체"). 순환이 있어도 멈추지 않는다 */
export function categoryLabel(categories: readonly CategorySummary[], category: CategorySummary): string {
  const byId = new Map(categories.map((item) => [item.id, item]))
  const names = [category.name]
  const visited = new Set([category.id])
  let parentId = category.parentId ?? null
  while (parentId !== null) {
    const parent = byId.get(parentId)
    if (parent === undefined || visited.has(parent.id)) break
    visited.add(parent.id)
    names.unshift(parent.name)
    parentId = parent.parentId ?? null
  }
  return names.join(' > ')
}

/** 사용 중인 분류만 고를 수 있다. 값은 id, 보이는 글은 상위 분류를 포함한 이름이다 */
export function toCategoryOptions(categories: readonly CategorySummary[] | undefined): ItemFieldOption[] {
  const list = categories ?? []
  return list.filter((category) => category.active).map((category) => ({ value: category.id, label: categoryLabel(list, category) }))
}

/** 사용 중인 단위만 고를 수 있다. 값은 id, 보이는 글은 이름이다 */
export function toUnitOptions(units: readonly UnitSummary[] | undefined): ItemFieldOption[] {
  return (units ?? []).filter((unit) => unit.active).map((unit) => ({ value: unit.id, label: unit.name }))
}

/**
 * 서버에서 받는 선택지(분류, 단위). 항목 정의에서 쓰는 것만 요청한다.
 * `optionsOf`는 항목의 고정 선택지를 우선하고, 없으면 서버의 선택지를 돌려준다.
 */
export function useFieldOptions(fields: readonly ItemField[]) {
  const { client, categoriesPath = DEFAULT_CATEGORIES_PATH, unitsPath = DEFAULT_UNITS_PATH } = useItemConnection()
  const categories = useQuery({
    queryKey: [...ITEMS_KEY, 'categories'],
    enabled: fields.some((field) => field.source === 'categories'),
    staleTime: 0,
    queryFn: async ({ signal }) => categoryListSchema.parse(await client.get(categoriesPath, { signal })),
  })
  const units = useQuery({
    queryKey: [...ITEMS_KEY, 'units'],
    enabled: fields.some((field) => field.source === 'units'),
    staleTime: 0,
    queryFn: async ({ signal }) => unitListSchema.parse(await client.get(unitsPath, { signal })),
  })

  const optionsOf = (field: ItemField): ItemFieldOption[] => {
    if (field.options !== undefined) return [...field.options]
    if (field.source === 'categories') return toCategoryOptions(categories.data)
    if (field.source === 'units') return toUnitOptions(units.data)
    return []
  }
  return { optionsOf, hasError: categories.isError || units.isError }
}
