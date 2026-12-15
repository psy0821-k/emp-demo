import type { QueryParams } from '../../types/api-types'
import { collectPages } from '../../excel/export-pages'
import { ExcelDownload } from '../../excel/excel-download'
import { useInventoryText } from '../../locales/inventory-text'
import { useInventoryApi } from '../../hooks/useInventory'

const HEADERS = ['itemCode', 'itemName', 'lotNumber', 'expiryDate', 'warehouse', 'location', 'quantity', 'safetyStock'] as const

/** 현재고의 엑셀 내려받기. 지금 조건의 결과를 담는다 */
export function StockExcel({ query }: { query: QueryParams }) {
  const text = useInventoryText()
  const api = useInventoryApi()

  const load = async () => {
    const result = await collectPages((pageQuery) => api.stocks(pageQuery), query)
    return {
      headers: HEADERS.map((key) => text(key)),
      rows: result.items.map((stock) => [
        stock.itemCode,
        stock.itemName,
        stock.lotNumber,
        stock.expiryDate ?? '',
        stock.warehouseName,
        stock.locationName,
        String(stock.quantity),
        String(stock.safetyStock ?? ''),
      ]),
      isTruncated: result.isTruncated,
    }
  }

  return <ExcelDownload name="stocks" load={load} />
}
