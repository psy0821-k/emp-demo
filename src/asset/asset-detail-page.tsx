import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { AssetChangeHistory } from './asset-change-history'
import { ASSET_ROUTES } from './asset-config'
import { AssetForm } from './asset-form'
import { AssetLabel } from './asset-label'
import { useAssetText } from './asset-text'
import { ASSET_KEY, useAssetAction, useAssetApi, useAssetOptions } from './use-asset'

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
      <p>
        <Link to={ASSET_ROUTES.list}>{text('backToList')}</Link>
      </p>
      <h2 id="asset-detail-title">{asset === undefined ? text('pageTitle') : `${asset.number} ${asset.name}`}</h2>
      {detail.isPending && <p role="status">{text('loading')}</p>}
      {(detail.isError || options.isError) && <p role="alert">{text('loadFailed')}</p>}
      <p role={action.message?.kind === 'error' ? 'alert' : 'status'}>{action.message?.text ?? ''}</p>
      {asset !== undefined && (
        <>
          <p>
            {text('status')}: {text(asset.status)} / {asset.departmentName} {asset.location}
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
              <p>
                {isConfirming ? (
                  <>
                    {text('confirmDispose')}{' '}
                    <button type="button" disabled={action.isPending} onClick={() => action.run(() => api.dispose(asset.id))}>
                      {text('dispose')}
                    </button>{' '}
                    <button type="button" onClick={() => setIsConfirming(false)}>
                      {text('cancel')}
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setIsConfirming(true)}>
                    {text('dispose')}
                  </button>
                )}
              </p>
            </>
          )}
          <h3>{text('moves')}</h3>
          {asset.moves.length === 0 ? (
            <p>{text('noMoves')}</p>
          ) : (
            <ul>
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
