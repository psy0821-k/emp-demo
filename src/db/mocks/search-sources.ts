import { hrStore } from './hr-handler-utils'
import { mdStore } from './md-handler-utils'
import { loadAssets } from './asset-store'
import { loadDocuments } from './document-handlers'
import type { SearchEntry } from './search-logic'

/** 담은 기능의 자료를 검색 항목으로 바꾼다 */
export function searchEntries(): SearchEntry[] {
  return [
    ...hrStore.load().employees.map((row) => ({
      type: 'employee' as const,
      id: row.id,
      title: row.name,
      detail: row.employeeNo,
      route: '/employees',
      link: `/employees/${row.id}`,
    })),
    ...mdStore.load().partners.map((row) => ({
      type: 'partner' as const,
      id: row.id,
      title: row.name,
      detail: row.partnerCode,
      route: '/partners',
      link: `/partners/${row.id}`,
    })),
    ...mdStore.load().items.map((row) => ({
      type: 'item' as const,
      id: row.id,
      title: row.name,
      detail: row.itemCode,
      route: '/items',
      link: `/items/${row.id}`,
    })),
    ...loadAssets().assets.map((row) => ({
      type: 'asset' as const,
      id: row.id,
      title: row.name,
      detail: row.number,
      route: '/assets',
      link: `/assets/${row.id}`,
    })),
    ...loadDocuments().items.map((row) => ({
      type: 'document' as const,
      id: row.id,
      title: row.title,
      detail: row.category,
      route: '/documents',
      link: '/documents',
    })),
  ]
}
