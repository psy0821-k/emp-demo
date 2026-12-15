import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { useState } from 'react'
import { Link } from 'react-router'
import { ASSET_CATEGORIES, ASSET_STATUSES, EMPTY_ASSET } from '../../services/asset-api'
import type { AssetFilter } from '../../services/asset-api'
import { assetDetailRoute } from '../../configs/asset-config'
import { AssetExcel } from '../../asset/asset-excel'
import { AssetForm } from '../../asset/asset-form'
import { useAssetText } from '../../asset/asset-text'
import { useAssetAction, useAssetApi, useAssetOptions } from '../../hooks/useAsset'
import { useDebounce } from '../../hooks/useDebounce'
import { STATUS_TONES } from '../../asset/asset-status-tones'
import { TableHead } from '../../page-layout/table-head'
import { ASSET_KEY } from '../../configs/query-keys'

const COLUMNS = ['number', 'name', 'category', 'department', 'location', 'manager', 'status'] as const

/** 자산 목록: 검색, 필터, 등록. canEdit는 표시용이며 서버가 권한을 검증한다 */
export function AssetListPage({ canEdit }: { canEdit: boolean }) {
  const text = useAssetText()
  const api = useAssetApi()
  const [filter, setFilter] = useState<AssetFilter>({ q: '', category: '', departmentId: '', status: '' })
  const options = useAssetOptions()
  // 입력하는 검색어만 늦추고 선택 조건은 바로 반영한다
  const query = { ...filter, q: useDebounce(filter.q) }
  const list = useQuery({ queryKey: [...ASSET_KEY, 'list', query], queryFn: ({ signal }) => api.list(query, signal) })
  const action = useAssetAction()
  const change = (next: Partial<AssetFilter>) => setFilter((current) => ({ ...current, ...next }))

  return (
    <section aria-labelledby="asset-title">
      <PageHeader titleId="asset-title" title={text('pageTitle')} />
      <div className="emp-toolbar">
        <label>
          {text('search')} <input type="search" value={filter.q} onChange={(event) => change({ q: event.target.value })} />
        </label>
        <label>
          {text('category')}{' '}
          <select value={filter.category} onChange={(event) => change({ category: event.target.value })}>
            <option value="">{text('all')}</option>
            {ASSET_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {text(category)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {text('department')}{' '}
          <select value={filter.departmentId} onChange={(event) => change({ departmentId: event.target.value })}>
            <option value="">{text('all')}</option>
            {(options.data?.departments ?? []).map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {text('status')}{' '}
          <select value={filter.status} onChange={(event) => change({ status: event.target.value })}>
            <option value="">{text('all')}</option>
            {ASSET_STATUSES.map((status) => (
              <option key={status} value={status}>
                {text(status)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <AssetExcel filter={filter} canEdit={canEdit} />
      {list.isPending && <p role="status">{text('loading')}</p>}
      {(list.isError || options.isError) && <p role="alert">{text('loadFailed')}</p>}
      {list.data?.items.length === 0 && <p className="emp-empty">{text('empty')}</p>}
      {list.data !== undefined && list.data.items.length > 0 && (
        <div className="emp-table-wrap">
          <table>
            <TableHead columns={COLUMNS} text={text} />
            <tbody>
              {list.data.items.map((asset) => (
                <tr key={asset.id}>
                  <td>
                    <Link to={assetDetailRoute(asset.id)}>{asset.number}</Link>
                  </td>
                  <td>{asset.name}</td>
                  <td>{text(asset.category)}</td>
                  <td>{asset.departmentName}</td>
                  <td>{asset.location}</td>
                  <td>{asset.managerName}</td>
                  <td>
                    <StatusBadge tone={STATUS_TONES[asset.status]}>{text(asset.status)}</StatusBadge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {canEdit && options.data !== undefined && (
        <AssetForm
          title={text('register')}
          initial={EMPTY_ASSET}
          options={options.data}
          disabled={action.isPending}
          onSubmit={(values, reset) => action.run(() => api.create(values), reset)}
        />
      )}
    </section>
  )
}
