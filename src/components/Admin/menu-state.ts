import type { MenuItem } from '../../types/admin-types'

/** 항목을 보여도 되는지 판단하는 함수. 권한 모듈의 확인 함수를 감싸 넘긴다 */
export type MenuVisibility = (item: MenuItem) => boolean

/**
 * 항목을 보여도 되는지. 판단 함수가 없으면 권한이 적히지 않은 항목만 보이고, 함수가 예외를 던지면
 * 그 항목만 숨긴다(기본 차단).
 */
function isAllowed(item: MenuItem, isVisible: MenuVisibility | undefined): boolean {
  if (isVisible === undefined) return item.permission === undefined
  try {
    return isVisible(item) === true
  } catch {
    return false
  }
}

/** 한 항목의 하위를 걸러 2단으로 펼친다. 숨겨진 항목의 하위는 함께 숨기고, 같은 id는 처음 것만 쓴다 */
function collectChildren(children: readonly MenuItem[], isVisible: MenuVisibility | undefined, seen: Set<string>): MenuItem[] {
  const result: MenuItem[] = []
  for (const child of children) {
    if (seen.has(child.id)) continue
    seen.add(child.id)
    if (!isAllowed(child, isVisible)) continue
    // 링크가 있거나 하위가 없는 항목은 그대로 두고, 3단 이상은 같은 2단에 이어 붙인다
    const deeper = child.children ?? []
    if (child.href !== undefined || deeper.length === 0) result.push({ ...child, children: undefined })
    result.push(...collectChildren(deeper, isVisible, seen))
  }
  return result
}

/**
 * 보여 줄 메뉴를 계산한다. 숨길 항목을 빼고, 하위가 모두 숨겨진 상위는 함께 숨기며,
 * 메뉴는 상위와 하위 2단까지만 쓴다.
 */
export function getVisibleMenu(items: readonly MenuItem[], isVisible?: MenuVisibility): MenuItem[] {
  const seen = new Set<string>()
  const result: MenuItem[] = []
  for (const item of items) {
    if (seen.has(item.id)) continue
    seen.add(item.id)
    if (!isAllowed(item, isVisible)) continue
    const original = item.children ?? []
    if (original.length === 0) {
      result.push({ ...item, children: undefined })
      continue
    }
    const children = collectChildren(original, isVisible, seen)
    if (children.length > 0) result.push({ ...item, children })
  }
  return result
}

/** 쿼리와 해시, 끝의 `/`를 정리한 같은 사이트 경로. 같은 사이트 경로가 아니면 undefined */
function normalizePath(path: string): string | undefined {
  const withoutSuffix = path.split(/[?#]/)[0] ?? ''
  if (!withoutSuffix.startsWith('/') || withoutSuffix.startsWith('//')) return undefined
  const trimmed = withoutSuffix.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

/** 항목 주소가 현재 경로와 경로 경계로 맞는지(`/a`는 `/a/1`과 맞고 `/ab`와는 맞지 않는다). 맞으면 주소 길이, 아니면 -1 */
function matchLength(href: string | undefined, currentPath: string): number {
  if (href === undefined) return -1
  const target = normalizePath(href)
  const current = normalizePath(currentPath)
  if (target === undefined || current === undefined) return -1
  if (target === '/') return current === '/' ? 1 : -1
  return current === target || current.startsWith(`${target}/`) ? target.length : -1
}

/** 현재 경로에 가장 길게 맞는 항목의 id(하나). 맞는 항목이 없으면 undefined */
export function getActiveMenuId(items: readonly MenuItem[], currentPath: string): string | undefined {
  let bestId: string | undefined
  let bestLength = -1
  const visit = (list: readonly MenuItem[]) => {
    for (const item of list) {
      const length = matchLength(item.href, currentPath)
      if (length > bestLength) {
        bestLength = length
        bestId = item.id
      }
      visit(item.children ?? [])
    }
  }
  visit(items)
  return bestId
}

/** 상위 항목이 선택된 하위(또는 자신)를 품고 있는지 */
export function containsMenuId(item: MenuItem, id: string | undefined): boolean {
  if (id === undefined) return false
  return item.id === id || (item.children ?? []).some((child) => containsMenuId(child, id))
}
