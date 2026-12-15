import { useQuery } from '@tanstack/react-query'
import { PageHeader } from '../Header'
import { StatusBadge } from '../../page-layout/status-badge'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { AssetChangeHistory } from '../../asset/asset-change-history'
import { ASSET_ROUTES } from '../../configs/asset-config'
import { AssetForm } from '../../asset/asset-form'
import { AssetLabel } from '../../asset/asset-label'
import { useAssetText } from '../../asset/asset-text'
import { useAssetAction, useAssetApi, useAssetOptions } from '../../hooks/useAsset'
import { STATUS_TONES } from '../../asset/asset-status-tones'
import { ASSET_KEY } from '../../configs/query-keys'

/** 자산 상세: 수정(위치 옮기기 포함), 이동 기록, 라벨 인쇄, 폐기 */
export function AssetDetailPage({ canEdit }: { canEdit: boolean }) {
  const { id = '' } = useParams()
  const text = useAssetText()
  const api = useAssetApi()
  const options = useAssetOptions()
  const detail = useQuery({ queryKey: [...ASSET_KEY, 'detail', id], queryFn: ({ signal }) => api.get(id, signal) })
  const action = useAssetAction()
  const [isConfirming, setIsConfirming] = useState(false)
  const asset = detail.data

  return (
    <section aria-labelledby="asset-detail-title">
      <PageHeader titleId="asset-detail-title" title={asset === undefined ? text('pageTitle') : `${asset.number} ${asset.name}`}>
        <Link to={ASSET_ROUTES.list} className="emp-button">
          {text('backToList')}
        </Link>
      </PageHeader>
      {detail.isPending && <p role="status">{text('loading')}</p>}
      {(detail.isError || options.isError) && <p role="alert">{text('loadFailed')}</p>}
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {asset !== undefined && (
        <>
          <p className="emp-summary">
            <StatusBadge tone={STATUS_TONES[asset.status]}>{text(asset.status)}</StatusBadge>
            <span>
              {asset.departmentName} {asset.location}
            </span>
          </p>
          <AssetLabel asset={asset} />
          {canEdit && asset.status !== 'disposed' && options.data !== undefined && (
            <>
              <AssetForm
                key={asset.id}
                title={text('edit')}
                initial={{ ...asset, status: asset.status }}
                options={options.data}
                disabled={action.isPending}
                onSubmit={(values) => action.run(() => api.update(asset.id, values))}
              />
              <div className="emp-actions">
                {isConfirming ? (
                  <span role="alertdialog" aria-label={text('dispose')}>
                    {text('confirmDispose')}
                    <button
                      type="button"
                      className="emp-button--danger"
                      disabled={action.isPending}
                      onClick={() => action.run(() => api.dispose(asset.id))}
                    >
                      {text('dispose')}
                    </button>
                    <button type="button" onClick={() => setIsConfirming(false)}>
                      {text('cancel')}
                    </button>
                  </span>
                ) : (
                  <button type="button" className="emp-button--danger" onClick={() => setIsConfirming(true)}>
                    {text('dispose')}
                  </button>
                )}
              </div>
            </>
          )}
          <h3>{text('moves')}</h3>
          {asset.moves.length === 0 ? (
            <p className="emp-empty">{text('noMoves')}</p>
          ) : (
            <ul className="emp-row-list">
              {asset.moves.map((move, index) => (
                <li key={index}>
                  {move.date}: {move.from} → {move.to}
                </li>
              ))}
            </ul>
          )}
          <AssetChangeHistory assetId={asset.id} />
        </>
      )}
    </section>
  )
}
