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
import { useItemConditions } from '../../item/item-conditions'
import { itemRoute } from '../../configs/item-config'
import { ItemExcel } from '../../item/item-excel'
import { ItemExport } from '../../item/item-export'
import { ItemImport } from '../../item/item-import'
import { fieldText } from '../../item/item-format'
import { ITEM_CODE_SORT_KEY, ITEM_FIELDS } from '../../item/item-fields'
import { ItemSearchForm } from '../../item/item-search-form'
import { ACTIVE_FILTERS, ACTIVE_TEXT, activeQuery, typeQuery } from '../../item/item-status'
import { useItemText } from '../../item/item-text'
import type { Item } from '../../item/item-types'
import { useItemApi } from '../../hooks/useItems'
import { ITEMS_KEY } from '../../configs/query-keys'

const LIST_FIELDS = ITEM_FIELDS.filter((field) => field.inList)
/** 정렬할 수 있는 열: 코드와 항목 정의에서 정렬 기준을 정한 열 */
const SORT_KEYS = [ITEM_CODE_SORT_KEY, ...LIST_FIELDS.flatMap((field) => (field.sortKey === undefined ? [] : [field.sortKey]))]

interface ItemListPageProps {
  /** 등록 버튼을 보일지. 화면 편의일 뿐이며 서버가 쓰기 권한을 최종으로 검증한다. 기본은 보기만 */
  canEdit?: boolean | undefined
}

/**
 * 품목 목록. 처음에는 사용 중인 품목만 보이고 사용 여부를 바꿔 폐지한 품목도 볼 수 있다. 조건과 쪽은 주소에 담긴다.
 * 불러오지 못하거나 응답 모양이 다르면 표 없이 오류와 다시 시도만 보인다.
 */
export function ItemListPage({ canEdit = false }: ItemListPageProps) {
  const text = useItemText()
  const api = useItemApi()
  const { active, type, keyword, setActive } = useItemConditions()
  const { sort, setSort } = useListSort(SORT_KEYS)
  const query = { ...activeQuery(active), ...typeQuery(type), ...(keyword === '' ? {} : { q: keyword }), ...toSortQuery(sort) }
  const items = usePagination<Item>({
    queryKey: ITEMS_KEY,
    query,
    fetchPage: (query, signal) => api.list(query, signal),
  })

  return (
    <section aria-labelledby="item-list-title">
      <PageHeader titleId="item-list-title" title={text('listTitle')}>
        <ItemExport query={query} />
        <ItemExcel query={query} />
        {canEdit && (
          <Link to={itemRoute('create')} className="emp-button emp-button--primary">
            {text('add')}
          </Link>
        )}
      </PageHeader>
      <div className="emp-toolbar">
        <ItemSearchForm />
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
      {canEdit && <ItemImport />}

      <TotalCount totalCount={items.totalCount} />
      {items.isPending && <p role="status">{text('loading')}</p>}
      {items.isError && (
        <div>
          <p role="alert">{text('loadFailed')}</p>
          <button type="button" onClick={items.retry}>
            {text('retry')}
          </button>
        </div>
      )}
      {!items.isError && items.totalCount === 0 && <p className="emp-empty">{text('empty')}</p>}
      {!items.isError && items.items.length > 0 && (
        <div className="emp-table-wrap">
          <table aria-busy={items.isPrevious} style={{ opacity: items.isPrevious ? 0.5 : 1 }}>
            <thead>
              <tr>
                <SortableHeader label={text('itemCode')} sortKey={ITEM_CODE_SORT_KEY} sort={sort} onSortChange={setSort} />
                {LIST_FIELDS.map((field) => (
                  <SortableHeader key={field.key} label={field.label} sortKey={field.sortKey} sort={sort} onSortChange={setSort} />
                ))}
                <th scope="col">{text('status')}</th>
              </tr>
            </thead>
            <tbody>
              {items.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.itemCode}</td>
                  {LIST_FIELDS.map((field, index) => (
                    <td key={field.key}>
                      {index === 0 ? (
                        <Link to={itemRoute('detail', item.id)}>{fieldText(item, field, text)}</Link>
                      ) : (
                        fieldText(item, field, text)
                      )}
                    </td>
                  ))}
                  <td>
                    <StatusBadge tone={item.active ? 'ok' : 'neutral'}>{text(item.active ? 'activeInUse' : 'activeClosed')}</StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="emp-list-footer">
        <PageSizeSelect size={items.size} options={items.sizeOptions} onSizeChange={items.setSize} />
        <Pagination page={items.page} totalPages={items.totalPages} onPageChange={items.setPage} />
      </div>
    </section>
  )
}
