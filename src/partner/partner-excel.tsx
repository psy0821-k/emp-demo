import type { QueryParams } from '../api/types'
import { collectPages } from '../csv-export/export-pages'
import { ExcelDownload } from '../excel/excel-download'
import { formatBusinessNumber } from '../inputs/business-number'
import { PARTNER_FIELDS } from './partner-fields'
import { usePartnerText } from './partner-text'
import { readText } from './partner-types'
import { usePartnerApi } from '../hooks/usePartners'

/** 거래처 목록의 엑셀 내려받기. 지금 조건의 결과를 담는다 */
export function PartnerExcel({ query }: { query: QueryParams }) {
  const text = usePartnerText()
  const api = usePartnerApi()

  const load = async () => {
    const result = await collectPages((pageQuery) => api.list(pageQuery), query)
    return {
      headers: [text('partnerCode'), ...PARTNER_FIELDS.map((field) => field.label), text('status')],
      rows: result.items.map((partner) => [
        partner.partnerCode,
        ...PARTNER_FIELDS.map((field) => {
          const value = readText(partner, field.key)
          if (field.kind === 'checkbox') return text(value === 'true' ? 'yes' : 'no')
          return field.kind === 'businessNumber' ? formatBusinessNumber(value) : value
        }),
        text(partner.active ? 'activeInUse' : 'activeClosed'),
      ]),
      isTruncated: result.isTruncated,
    }
  }

  return <ExcelDownload name="partners" load={load} />
}
