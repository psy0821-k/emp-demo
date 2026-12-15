import type { QueryParams } from '../../types/api-types'
import { collectPages } from '../../utils/export-pages'
import { ExcelDownload } from '../Excel/excel-download'
import { ITEM_FIELDS } from '../../types/item-field-types'
import { fieldText } from './item-format'
import { useItemText } from '../../locales/item-text'
import { useItemApi } from '../../hooks/useItems'

/** 품목 목록의 엑셀 내려받기. 지금 조건의 결과를 담는다 */
export function ItemExcel({ query }: { query: QueryParams }) {
  const text = useItemText()
  const api = useItemApi()

  const load = async () => {
    const result = await collectPages((pageQuery) => api.list(pageQuery), query)
    return {
      headers: [text('itemCode'), ...ITEM_FIELDS.map((field) => field.label), text('status')],
      rows: result.items.map((item) => [
        item.itemCode,
        ...ITEM_FIELDS.map((field) => fieldText(item, field, text)),
        text(item.active ? 'activeInUse' : 'activeClosed'),
      ]),
      isTruncated: result.isTruncated,
    }
  }

  return <ExcelDownload name="items" load={load} />
}
