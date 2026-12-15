import { Link } from 'react-router'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { PageSizeSelect } from '../../list/page-size-select'
import { Pagination } from '../../list/pagination'
import { TotalCount } from '../../list/total-count'
import { usePagination } from '../../hooks/usePagination'
import { SortableHeader } from '../../list-sort/sortable-header'
import { toSortQuery } from '../../list-sort/sort-params'
import { useListSort } from '../../hooks/useListSort'
import { formatBusinessNumber } from '../../inputs/business-number'
import { usePartnerConditions } from '../../partner/partner-conditions'
import { partnerRoute } from '../../partner/partner-config'
import { PartnerExcel } from '../../partner/partner-excel'
import { PartnerExport } from '../../partner/partner-export'
import { PartnerImport } from '../../partner/partner-import'
import { PARTNER_CODE_SORT_KEY, PARTNER_FIELDS } from '../../partner/partner-fields'
import type { PartnerField } from '../../partner/partner-fields'
import { PartnerSearchForm } from '../../partner/partner-search-form'
import { ACTIVE_FILTERS, ACTIVE_TEXT, activeQuery, typeQuery } from '../../partner/partner-status'
import { usePartnerText } from '../../partner/partner-text'
import type { PartnerText } from '../../partner/partner-text-keys'
import { readText } from '../../partner/partner-types'
import type { Partner } from '../../partner/partner-types'
import { usePartnerApi } from '../../hooks/usePartners'
import { PARTNERS_KEY } from '../../configs/query-keys'

const LIST_FIELDS = PARTNER_FIELDS.filter((field) => field.inList)
/** 정렬할 수 있는 열: 코드와 항목 정의에서 정렬 기준을 정한 열 */
const SORT_KEYS = [PARTNER_CODE_SORT_KEY, ...LIST_FIELDS.flatMap((field) => (field.sortKey === undefined ? [] : [field.sortKey]))]

/** 표에 보일 값. 체크 항목은 체크하면 `✓`(화면 읽기 프로그램에는 "예")이고, 사업자등록번호는 하이픈을 넣어 보인다 */
function cellText(partner: Partner, field: PartnerField, text: PartnerText): string {
  const value = readText(partner, field.key)
  if (field.kind === 'checkbox') return value === 'true' ? text('yes') : text('no')
  if (field.kind === 'businessNumber') return formatBusinessNumber(value)
  return value
}

interface PartnerListPageProps {
  /** 등록 버튼을 보일지. 화면 편의일 뿐이며 서버가 쓰기 권한을 최종으로 검증한다. 기본은 보기만 */
  canEdit?: boolean | undefined
}

/**
 * 거래처 목록. 처음에는 사용 중인 거래처만 보이고 사용 여부를 바꿔 폐지한 거래처도 볼 수 있다. 조건과 쪽은 주소에 담긴다.
 * 불러오지 못하거나 응답 모양이 다르면 표 없이 오류와 다시 시도만 보인다.
 */
export function PartnerListPage({ canEdit = false }: PartnerListPageProps) {
  const text = usePartnerText()
  const api = usePartnerApi()
  const { active, type, keyword, setActive } = usePartnerConditions()
  const { sort, setSort } = useListSort(SORT_KEYS)
  const query = { ...activeQuery(active), ...typeQuery(type), ...(keyword === '' ? {} : { q: keyword }), ...toSortQuery(sort) }
  const partners = usePagination<Partner>({
    queryKey: PARTNERS_KEY,
    query,
    fetchPage: (query, signal) => api.list(query, signal),
  })

  return (
    <section aria-labelledby="partner-list-title">
      <PageHeader titleId="partner-list-title" title={text('listTitle')}>
        <PartnerExport query={query} />
        <PartnerExcel query={query} />
        {canEdit && (
          <Link to={partnerRoute('create')} className="emp-button emp-button--primary">
            {text('add')}
          </Link>
        )}
      </PageHeader>
      <div className="emp-toolbar">
        <PartnerSearchForm />
        <label>
          {text('activeLabel')}{' '}
          <select
            value={active}
            onChange={(event) => setActive(ACTIVE_FILTERS.find((filter) => filter === event.target.value) ?? 'active')}
          >
            {ACTIVE_FILTERS.map((filter) => (
              <option key={filter} value={filter}>
                {text(ACTIVE_TEXT[filter])}
              </option>
            ))}
          </select>
        </label>
      </div>
      {canEdit && <PartnerImport />}

      <TotalCount totalCount={partners.totalCount} />
      {partners.isPending && <p role="status">{text('loading')}</p>}
      {partners.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={partners.retry}>
            {text('retry')}
          </button>
        </div>
      )}
      {!partners.isError && partners.totalCount === 0 && <p className="emp-empty">{text('empty')}</p>}
      {!partners.isError && partners.items.length > 0 && (
        <div className="emp-table-wrap">
          <table aria-busy={partners.isPrevious} style={{ opacity: partners.isPrevious ? 0.5 : 1 }}>
            <thead>
              <tr>
                <SortableHeader label={text('partnerCode')} sortKey={PARTNER_CODE_SORT_KEY} sort={sort} onSortChange={setSort} />
                {LIST_FIELDS.map((field) => (
                  <SortableHeader key={field.key} label={field.label} sortKey={field.sortKey} sort={sort} onSortChange={setSort} />
                ))}
                <th scope="col">{text('status')}</th>
              </tr>
            </thead>
            <tbody>
              {partners.items.map((partner) => (
                <tr key={partner.id}>
                  <td>{partner.partnerCode}</td>
                  {LIST_FIELDS.map((field, index) => (
                    <td key={field.key}>
                      {index === 0 ? (
                        <Link to={partnerRoute('detail', partner.id)}>{cellText(partner, field, text)}</Link>
                      ) : (
                        cellText(partner, field, text)
                      )}
                    </td>
                  ))}
                  <td>
                    <StatusBadge tone={partner.active ? 'ok' : 'neutral'}>
                      {text(partner.active ? 'activeInUse' : 'activeClosed')}
                    </StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="emp-list-footer">
        <PageSizeSelect size={partners.size} options={partners.sizeOptions} onSizeChange={partners.setSize} />
        <Pagination page={partners.page} totalPages={partners.totalPages} onPageChange={partners.setPage} />
      </div>
    </section>
  )
}
